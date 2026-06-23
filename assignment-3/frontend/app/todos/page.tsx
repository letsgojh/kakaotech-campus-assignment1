import TodoListCard from "./_components/TodoListCard";
import { fetchTodoListAction, type TodoFilter } from "./actions";

type TodosPageProps = {
  searchParams: Promise<{
    filter?: string;
    search?: string;
  }>;
};

function normalizeFilter(filter?: string): TodoFilter {
  return filter === "active" || filter === "completed" ? filter : "all";
}

export default async function TodosPage({ searchParams }: TodosPageProps) {
  const resolvedSearchParams = await searchParams;
  const filter = normalizeFilter(resolvedSearchParams.filter);
  const search = resolvedSearchParams.search?.trim() ?? "";
  const todos = await fetchTodoListAction({ filter, search });
  const dataSignature = todos
    .map((todo) => `${todo.id}:${todo.title}:${todo.completed}:${todo.date}`)
    .join("|");

  return (
    <TodoListCard
      key={`${filter}:${search}:${dataSignature}`}
      activeFilter={filter}
      initialSearch={search}
      initialTodos={todos}
    />
  );
}
