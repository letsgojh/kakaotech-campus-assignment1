import Link from "next/link";
import { notFound } from "next/navigation";
import TodoForm from "../_components/TodoForm";
import { fetchTodoByIdAction } from "../actions";

type EditTodoPageProps = {
  params: Promise<{
    todoId: string;
  }>;
};

export default async function EditTodoPage({ params }: EditTodoPageProps) {
  const { todoId } = await params;
  const todo = await fetchTodoByIdAction(todoId);

  if (!todo) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f7f5fb] px-6 py-10 text-zinc-950">
      <section className="mx-auto w-full max-w-xl space-y-6">
        <div>
          <Link href="/todos" className="text-sm font-medium text-[#672be0]">
            목록으로
          </Link>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">
            Todo 수정
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            작업 내용과 완료 상태를 최신으로 정리하세요.
          </p>
        </div>

        <div className="rounded-md border border-zinc-200 bg-white p-6 shadow-sm">
          <TodoForm todo={todo} />
        </div>
      </section>
    </main>
  );
}
