import Link from "next/link";
import TodoForm from "../_components/TodoForm";

export default function NewTodoPage() {
  return (
    <main className="min-h-screen bg-[#f7f5fb] px-6 py-10 text-zinc-950">
      <section className="mx-auto w-full max-w-xl space-y-6">
        <div>
          <Link href="/todos" className="text-sm font-medium text-[#672be0]">
            목록으로
          </Link>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">
            Todo 생성
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            오늘 처리할 작업을 간단하게 등록하세요.
          </p>
        </div>

        <div className="rounded-md border border-zinc-200 bg-white p-6 shadow-sm">
          <TodoForm />
        </div>
      </section>
    </main>
  );
}
