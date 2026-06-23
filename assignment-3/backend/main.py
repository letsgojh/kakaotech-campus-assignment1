import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import Boolean, Column, DateTime, Integer, String, create_engine, inspect, text
from sqlalchemy.orm import Session, declarative_base, sessionmaker


def load_local_environment_variables() -> None:
    env_file_path = Path(__file__).with_name(".env.local")
    if not env_file_path.exists():
        return

    # FastAPI does not load .env.local by default, so read simple KEY=VALUE
    # pairs before creating the database engine.
    for raw_line in env_file_path.read_text().splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        environment_key, environment_value = line.split("=", 1)
        os.environ.setdefault(
            environment_key.strip(),
            environment_value.strip().strip("\"'"),
        )


def get_required_environment_variable(variable_name: str) -> str:
    variable_value = os.environ.get(variable_name)
    if not variable_value:
        raise RuntimeError(f"{variable_name} environment variable is required")

    return variable_value


def get_allowed_cors_origins() -> list[str]:
    cors_origin_text = get_required_environment_variable("CORS_ALLOW_ORIGINS")
    return [
        origin.strip()
        for origin in cors_origin_text.split(",")
        if origin.strip()
    ]


load_local_environment_variables()

database_url = get_required_environment_variable("DATABASE_URL")
database_connect_args = (
    {"check_same_thread": False} if database_url.startswith("sqlite") else {}
)

engine = create_engine(database_url, connect_args=database_connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Todo(Base):
    __tablename__ = "todos"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    completed = Column(Boolean, nullable=False, default=False)
    date = Column(String, nullable=False, default="")
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class TodoCreate(BaseModel):
    title: str = Field(min_length=1)
    completed: bool = False
    date: str


class TodoUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1)
    completed: bool | None = None
    date: str | None = None


class TodoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    completed: bool
    date: str
    created_at: datetime | None = None


Base.metadata.create_all(bind=engine)


def migrate_todos_table() -> None:
    existing_column_names = {
        column["name"] for column in inspect(engine).get_columns("todos")
    }

    # Older assignment runs may have created an incomplete todos table.
    # Add missing columns without deleting existing rows.
    with engine.begin() as connection:
        if "title" not in existing_column_names:
            connection.execute(
                text("ALTER TABLE todos ADD COLUMN title VARCHAR NOT NULL DEFAULT ''")
            )
        if "completed" not in existing_column_names:
            connection.execute(
                text(
                    "ALTER TABLE todos ADD COLUMN completed BOOLEAN NOT NULL DEFAULT 0"
                )
            )
        if "date" not in existing_column_names:
            connection.execute(
                text("ALTER TABLE todos ADD COLUMN date VARCHAR NOT NULL DEFAULT ''")
            )
        if "created_at" not in existing_column_names:
            connection.execute(
                text("ALTER TABLE todos ADD COLUMN created_at DATETIME")
            )
        connection.execute(
            text("UPDATE todos SET date = :today WHERE date = ''"),
            {"today": datetime.now().date().isoformat()},
        )
        connection.execute(
            text("UPDATE todos SET created_at = :now WHERE created_at IS NULL"),
            {"now": datetime.now(timezone.utc)},
        )


migrate_todos_table()

app = FastAPI(title="Todo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_database_session():
    database_session = SessionLocal()
    try:
        yield database_session
    finally:
        database_session.close()


TodoDatabaseSession = Annotated[Session, Depends(get_database_session)]


@app.get("/todos", response_model=list[TodoResponse])
@app.get("/tods", response_model=list[TodoResponse])
def get_todo_list(
    database_session: TodoDatabaseSession,
    date: str | None = Query(default=None),
    filter: str | None = Query(default=None),
    search: str | None = Query(default=None),
):
    todo_query = database_session.query(Todo)

    if date:
        todo_query = todo_query.filter(Todo.date == date)

    if filter == "active":
        todo_query = todo_query.filter(Todo.completed.is_(False))
    elif filter == "completed":
        todo_query = todo_query.filter(Todo.completed.is_(True))
    elif filter not in (None, "", "all"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="filter must be one of all, active, completed",
        )

    search_keyword = search.strip() if search else ""
    if search_keyword:
        todo_query = todo_query.filter(Todo.title.ilike(f"%{search_keyword}%"))

    return todo_query.order_by(Todo.date, Todo.id).all()


@app.post("/tods", response_model=TodoResponse, status_code=status.HTTP_201_CREATED)
@app.post("/todos", response_model=TodoResponse, status_code=status.HTTP_201_CREATED)
def create_todo(todo_payload: TodoCreate, database_session: TodoDatabaseSession):
    new_todo = Todo(
        title=todo_payload.title,
        completed=todo_payload.completed,
        date=todo_payload.date,
    )
    database_session.add(new_todo)
    database_session.commit()
    database_session.refresh(new_todo)
    return new_todo


@app.put("/todos/{todo_id}", response_model=TodoResponse)
@app.patch("/todos/{todo_id}", response_model=TodoResponse)
def update_todo(
    todo_id: int,
    todo_payload: TodoUpdate,
    database_session: TodoDatabaseSession,
):
    todo_to_update = database_session.get(Todo, todo_id)
    if todo_to_update is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found",
        )

    update_data = todo_payload.model_dump(exclude_unset=True)

    for field_name, field_value in update_data.items():
        setattr(todo_to_update, field_name, field_value)

    database_session.commit()
    database_session.refresh(todo_to_update)
    return todo_to_update


@app.delete("/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, database_session: TodoDatabaseSession):
    todo_to_delete = database_session.get(Todo, todo_id)
    if todo_to_delete is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found",
        )

    database_session.delete(todo_to_delete)
    database_session.commit()
