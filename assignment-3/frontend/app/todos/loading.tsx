export default function TodosLoading() {
  return (
    <main className="min-h-screen bg-[#f7f5fb] px-6 py-10">
      <section className="mx-auto w-full max-w-4xl space-y-8">
        <div className="space-y-3">
          <div className="h-4 w-24 animate-pulse rounded-md bg-[#d8caf9]" />
          <div className="h-8 w-40 animate-pulse rounded-md bg-zinc-200" />
          <div className="h-4 w-64 animate-pulse rounded-md bg-zinc-200" />
        </div>

        <div className="divide-y divide-zinc-100 rounded-md border border-zinc-200 bg-white shadow-sm">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between px-4 py-4">
              <div className="space-y-2">
                <div className="h-5 w-56 animate-pulse rounded-md bg-zinc-200" />
                <div className="h-3 w-20 animate-pulse rounded-md bg-zinc-100" />
              </div>
              <div className="h-9 w-24 animate-pulse rounded-md bg-zinc-200" />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
