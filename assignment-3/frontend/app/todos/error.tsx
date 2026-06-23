"use client";

type TodosErrorProps = {
  error: Error;
  reset: () => void;
};

export default function TodosError({ error, reset }: TodosErrorProps) {
  return (
    <main className="min-h-screen bg-[#f7f5fb] px-6 py-10">
      <section className="mx-auto w-full max-w-xl rounded-md border border-red-200 bg-white p-6">
        <h1 className="text-2xl font-semibold text-zinc-950">
          Todo 데이터를 불러오지 못했습니다
        </h1>
        <p className="mt-3 text-sm text-zinc-600">{error.message}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 h-10 rounded-md bg-[#672be0] px-4 text-sm font-medium text-white transition hover:bg-[#5421bb]"
        >
          다시 시도
        </button>
      </section>
    </main>
  );
}
