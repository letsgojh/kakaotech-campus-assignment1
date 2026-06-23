# Assignment 3 Todo App

Next.js frontend와 FastAPI backend를 연동한 Todo CRUD 애플리케이션입니다.

## Stack

- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS
- Backend: FastAPI, SQLAlchemy, SQLite
- API flow: Page/Form -> Server Action -> Next.js API Route -> FastAPI

## Features

- Todo 전체 목록 조회
- 새 Todo 생성
- 기존 Todo 제목 및 완료 상태 수정
- Todo 삭제
- Todo 완료 여부 표시
- Todo 데이터 로딩 중 skeleton UI 표시
- Todo API 요청 실패 시 에러 화면 표시
- Next.js Server Component 기반 목록/수정 데이터 조회
- Next.js Server Action 기반 생성/수정/삭제 처리
- Next.js API Route를 통한 FastAPI backend 프록시
- `.env.local` 기반 frontend/backend 환경변수 분리
- SQLite 기반 Todo 데이터 저장
- FastAPI CORS 설정을 통한 frontend 연동

## Directory

```text
assignment-3/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.local
│   └── todos.db
└── frontend/
    ├── app/
    │   ├── api/todos/
    │   └── todos/
    ├── package.json
    └── .env.local
```

## Environment Variables

### Backend

`assignment-3/backend/.env.local`

```env
DATABASE_URL=sqlite:///./todos.db
CORS_ALLOW_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Frontend

`assignment-3/frontend/.env.local`

```env
BACKEND_API_URL=http://127.0.0.1:8000
```

## Install

### Backend

```bash
cd assignment-3/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Frontend

```bash
cd assignment-3/frontend
npm install
```

## Run

터미널을 2개 열고 각각 실행합니다.

### 1. Backend

```bash
cd assignment-3/backend
source .venv/bin/activate
python3 -m uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

### 2. Frontend

```bash
cd assignment-3/frontend
npm run dev
```

Frontend URL:

```text
http://localhost:3000/todos
```

## Backend API

FastAPI에서 제공하는 Todo API입니다.

| Method | Path | Description |
| --- | --- | --- |
| GET | `/tods` | 전체 Todo 목록 조회 |
| POST | `/tods` | 새 Todo 생성 |
| PUT | `/todos/{id}` | Todo 수정 |
| DELETE | `/todos/{id}` | Todo 삭제 |

`GET /todos`, `POST /todos`도 alias로 함께 동작합니다.

## Frontend Routes

| Path | Description |
| --- | --- |
| `/todos` | Todo 목록 |
| `/todos/new` | Todo 생성 |
| `/todos/[todoId]` | Todo 수정 |

## Main Files

- `assignment-3/backend/main.py`: FastAPI Todo CRUD API
- `assignment-3/frontend/app/api/todos/route.ts`: Next.js API Route 목록 조회/생성
- `assignment-3/frontend/app/api/todos/[todoId]/route.ts`: Next.js API Route 단건 조회/수정/삭제
- `assignment-3/frontend/app/todos/actions.ts`: Server Actions
- `assignment-3/frontend/app/todos/page.tsx`: Todo 목록 페이지
- `assignment-3/frontend/app/todos/new/page.tsx`: Todo 생성 페이지
- `assignment-3/frontend/app/todos/[todoId]/page.tsx`: Todo 수정 페이지
- `assignment-3/frontend/app/todos/error.tsx`: Todo 에러 화면
- `assignment-3/frontend/app/todos/loading.tsx`: Todo 로딩 화면

## Check

### Backend

```bash
cd assignment-3/backend
python3 -m compileall main.py
```

### Frontend

```bash
cd assignment-3/frontend
npx tsc --noEmit
```
