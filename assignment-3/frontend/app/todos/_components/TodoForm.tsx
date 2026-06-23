import Link from "next/link";
import { createTodoAction, updateTodoAction } from "../actions";
import type { Todo } from "../_lib/api";

type TodoFormProps = {
  todo?: Todo;
};

export default function TodoForm({ todo }: TodoFormProps) {
  const isEdit = Boolean(todo);
  const submitButtonLabel = isEdit ? "수정하기" : "생성하기";

  return (
    <form action={isEdit ? updateTodoAction : createTodoAction} className="space-y-6">
      {todo ? <input type="hidden" name="todoId" value={todo.id} /> : null}
      <input
        type="hidden"
        name="date"
        value={todo?.date ?? new Date().toISOString().slice(0, 10)}
      />

      <div className="space-y-2">
        <label htmlFor="title" className="block text-sm font-medium text-zinc-700">
          제목
        </label>
        <input
          id="title"
          name="title"
          defaultValue={todo?.title ?? ""}
          className="h-11 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-[#672be0] focus:ring-3 focus:ring-[#672be0]/10"
          placeholder="할 일을 입력하세요"
          required
        />
      </div>

      <label className="flex items-center gap-3 text-sm text-zinc-700">
        <input
          type="checkbox"
          name="completed"
          defaultChecked={todo?.completed ?? false}
          className="h-4 w-4 rounded border-zinc-300 accent-[#672be0]"
        />
        완료됨
      </label>

      <div className="flex gap-3">
        <button
          type="submit"
          className="h-10 rounded-md bg-[#672be0] px-4 text-sm font-medium text-white transition hover:bg-[#5421bb]"
        >
          {submitButtonLabel}
        </button>
        <Link
          href="/todos"
          className="inline-flex h-10 items-center rounded-md border border-zinc-200 px-4 text-sm font-medium text-zinc-700 transition hover:border-[#672be0] hover:text-[#672be0]"
        >
          취소
        </Link>
      </div>
    </form>
  );
}
