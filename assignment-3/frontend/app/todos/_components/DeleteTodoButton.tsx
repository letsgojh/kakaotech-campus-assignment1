import { deleteTodoAction } from "../actions";

type DeleteTodoButtonProps = {
  todoId: number;
};

export default function DeleteTodoButton({ todoId }: DeleteTodoButtonProps) {
  return (
    <form action={deleteTodoAction}>
      <input type="hidden" name="todoId" value={todoId} />
      <button
        type="submit"
        className="h-9 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
      >
        삭제
      </button>
    </form>
  );
}
