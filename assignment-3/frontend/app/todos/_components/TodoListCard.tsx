"use client";

import axios from "axios";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import type { Todo } from "../_lib/api";

type FilterStatus = "all" | "active" | "completed";

type TodoListCardProps = {
  activeFilter: FilterStatus;
  initialSearch: string;
  initialTodos: Todo[];
};

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
const FILTERS: { label: string; value: FilterStatus }[] = [
  { label: "전체", value: "all" },
  { label: "진행 중", value: "active" },
  { label: "완료", value: "completed" },
];

function toDateText(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDateText(dateText: string) {
  const [year, month, day] = dateText.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);

  return nextDate;
}

function getMonday(date: Date) {
  const monday = new Date(date);
  const day = monday.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  monday.setDate(monday.getDate() + diff);
  monday.setHours(0, 0, 0, 0);

  return monday;
}

export default function TodoListCard({
  activeFilter,
  initialSearch,
  initialTodos,
}: TodoListCardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [todos, setTodos] = useState<Todo[]>(initialTodos);
  const [selectedDate, setSelectedDate] = useState(() => toDateText(new Date()));
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [searchKeyword, setSearchKeyword] = useState(initialSearch);
  const [editingTodoId, setEditingTodoId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  function replaceTodoQuery(nextQuery: {
    filter?: FilterStatus;
    search?: string;
  }) {
    const nextSearchParams = new URLSearchParams(searchParams.toString());

    if (nextQuery.filter !== undefined) {
      if (nextQuery.filter === "all") {
        nextSearchParams.delete("filter");
      } else {
        nextSearchParams.set("filter", nextQuery.filter);
      }
    }

    if (nextQuery.search !== undefined) {
      const trimmedSearch = nextQuery.search.trim();

      if (trimmedSearch) {
        nextSearchParams.set("search", trimmedSearch);
      } else {
        nextSearchParams.delete("search");
      }
    }

    const queryText = nextSearchParams.toString();
    router.replace(queryText ? `${pathname}?${queryText}` : pathname, {
      scroll: false,
    });
  }

  const weekDates = useMemo(() => {
    const monday = getMonday(parseDateText(selectedDate));

    return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  }, [selectedDate]);

  const weekStartText = toDateText(weekDates[0]);
  const weekEndText = toDateText(weekDates[6]);

  const todoCountsByDate = useMemo(() => {
    return todos.reduce<Record<string, number>>((counts, todo) => {
      counts[todo.date] = (counts[todo.date] ?? 0) + 1;

      return counts;
    }, {});
  }, [todos]);

  const visibleTodos = useMemo(() => {
    return todos.filter((todo) => todo.date === selectedDate);
  }, [selectedDate, todos]);

  async function handleCreateTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = newTodoTitle.trim();
    if (!title) {
      return;
    }

    try {
      setErrorMessage("");
      const response = await axios.post<Todo>("/api/todos", {
        title,
        completed: false,
        date: selectedDate,
      });

      setTodos((currentTodos) => [...currentTodos, response.data]);
      setNewTodoTitle("");
      router.refresh();
    } catch {
      setErrorMessage("Todo를 추가하지 못했습니다.");
    }
  }

  async function handleToggleTodo(todo: Todo) {
    try {
      setErrorMessage("");
      const response = await axios.patch<Todo>(`/api/todos/${todo.id}`, {
        completed: !todo.completed,
      });

      setTodos((currentTodos) =>
        currentTodos.map((currentTodo) =>
          currentTodo.id === todo.id ? response.data : currentTodo,
        ),
      );
      router.refresh();
    } catch {
      setErrorMessage("Todo 상태를 변경하지 못했습니다.");
    }
  }

  function startEditing(todo: Todo) {
    setEditingTodoId(todo.id);
    setEditingTitle(todo.title);
  }

  async function handleUpdateTodo(todo: Todo) {
    const title = editingTitle.trim();
    if (!title) {
      return;
    }

    try {
      setErrorMessage("");
      const response = await axios.patch<Todo>(`/api/todos/${todo.id}`, {
        title,
      });

      setTodos((currentTodos) =>
        currentTodos.map((currentTodo) =>
          currentTodo.id === todo.id ? response.data : currentTodo,
        ),
      );
      setEditingTodoId(null);
      setEditingTitle("");
      router.refresh();
    } catch {
      setErrorMessage("Todo를 수정하지 못했습니다.");
    }
  }

  async function handleDeleteTodo(todoId: number) {
    try {
      setErrorMessage("");
      await axios.delete(`/api/todos/${todoId}`);
      setTodos((currentTodos) =>
        currentTodos.filter((todo) => todo.id !== todoId),
      );
      router.refresh();
    } catch {
      setErrorMessage("Todo를 삭제하지 못했습니다.");
    }
  }

  function moveWeek(dayCount: number) {
    setSelectedDate((currentDate) =>
      toDateText(addDays(parseDateText(currentDate), dayCount)),
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#ebe6f7] px-4 py-8 text-[#333]">
      <section className="w-full max-w-[420px] rounded-[20px] bg-white px-5 py-6 shadow-[0_18px_45px_rgba(76,34,184,0.16)] sm:px-6">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold italic text-[#4c22b8]">
            Todo List
          </h1>

          <div className="mt-3 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => moveWeek(-7)}
              className="grid h-8 w-8 place-items-center rounded-full bg-[#eee7fb] text-lg font-bold text-[#5b2dcc] transition hover:bg-[#e5ddf5]"
              aria-label="이전 주"
            >
              ‹
            </button>
            <p className="min-w-0 text-xs font-medium text-[#aaa]">
              {weekStartText} ~ {weekEndText}
            </p>
            <button
              type="button"
              onClick={() => moveWeek(7)}
              className="grid h-8 w-8 place-items-center rounded-full bg-[#eee7fb] text-lg font-bold text-[#5b2dcc] transition hover:bg-[#e5ddf5]"
              aria-label="다음 주"
            >
              ›
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-7 gap-1.5">
          {weekDates.map((date) => {
            const dateText = toDateText(date);
            const isSelected = dateText === selectedDate;

            return (
              <button
                key={dateText}
                type="button"
                onClick={() => setSelectedDate(dateText)}
                className={`flex min-h-[72px] flex-col items-center justify-center rounded-xl px-1 text-xs font-semibold transition ${
                  isSelected
                    ? "bg-[#5b2dcc] text-white shadow-[0_8px_18px_rgba(91,45,204,0.26)]"
                    : "bg-[#eee7fb] text-[#5b2dcc] hover:bg-[#e5ddf5]"
                }`}
              >
                <span>{WEEKDAY_LABELS[date.getDay()]}</span>
                <span className="mt-1 text-lg leading-none">{date.getDate()}</span>
                <span className="mt-1 text-[11px] opacity-80">
                  {todoCountsByDate[dateText] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleCreateTodo} className="mt-6 flex gap-2">
          <input
            value={newTodoTitle}
            onChange={(event) => setNewTodoTitle(event.target.value)}
            placeholder="할 일을 입력하세요"
            className="h-11 min-w-0 flex-1 rounded-full border border-[#e5ddf5] bg-white px-4 text-sm outline-none transition placeholder:text-[#aaa] focus:border-[#5b2dcc] focus:ring-3 focus:ring-[#5b2dcc]/15"
          />
          <button
            type="submit"
            className="h-11 rounded-full bg-[#5b2dcc] px-5 text-sm font-bold text-white transition hover:bg-[#4c22b8]"
          >
            추가
          </button>
        </form>

        <label className="mt-3 flex h-11 items-center rounded-full border border-[#e5ddf5] bg-white px-4 focus-within:border-[#5b2dcc] focus-within:ring-3 focus-within:ring-[#5b2dcc]/15">
          <span
            className="relative mr-3 h-3.5 w-3.5 rounded-full border-2 border-[#aaa] after:absolute after:-bottom-1 after:-right-1 after:h-2 after:w-0.5 after:rotate-[-45deg] after:rounded-full after:bg-[#aaa]"
            aria-hidden="true"
          />
          <input
            value={searchKeyword}
            onChange={(event) => {
              const nextSearchKeyword = event.target.value;

              setSearchKeyword(nextSearchKeyword);
              replaceTodoQuery({ search: nextSearchKeyword });
            }}
            placeholder="검색어를 입력하세요"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#aaa]"
          />
        </label>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {FILTERS.map((filter) => {
            const isSelected = filter.value === activeFilter;

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => replaceTodoQuery({ filter: filter.value })}
                className={`h-10 rounded-full text-sm font-bold transition ${
                  isSelected
                    ? "bg-[#5b2dcc] text-white"
                    : "bg-[#eee7fb] text-[#5b2dcc] hover:bg-[#e5ddf5]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {errorMessage ? (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-600">
            {errorMessage}
          </p>
        ) : null}

        <div className="mt-5 space-y-3">
          {visibleTodos.length === 0 ? (
            <p className="rounded-2xl bg-[#eee7fb] px-4 py-5 text-center text-sm font-medium text-[#aaa]">
              할 일이 없습니다
            </p>
          ) : (
            visibleTodos.map((todo) => {
              const isEditing = editingTodoId === todo.id;

              return (
                <div
                  key={todo.id}
                  className="flex items-center gap-3 rounded-2xl bg-[#eee7fb] px-3 py-3"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTodo(todo)}
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition ${
                      todo.completed
                        ? "border-[#5b2dcc] bg-[#5b2dcc] text-white"
                        : "border-[#cdbdf1] bg-white text-transparent hover:border-[#5b2dcc]"
                    }`}
                    aria-label={todo.completed ? "미완료로 변경" : "완료로 변경"}
                  >
                    ✓
                  </button>

                  {isEditing ? (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        void handleUpdateTodo(todo);
                      }}
                      className="min-w-0 flex-1"
                    >
                      <input
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                        className="h-9 w-full rounded-full border border-[#e5ddf5] bg-white px-3 text-sm outline-none focus:border-[#5b2dcc]"
                        autoFocus
                      />
                    </form>
                  ) : (
                    <p
                      className={`min-w-0 flex-1 truncate text-sm font-semibold ${
                        todo.completed
                          ? "text-[#aaa] line-through"
                          : "text-[#333]"
                      }`}
                    >
                      {todo.title}
                    </p>
                  )}

                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => void handleUpdateTodo(todo)}
                      className="h-8 rounded-full bg-[#5b2dcc] px-3 text-xs font-bold text-white"
                    >
                      저장
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEditing(todo)}
                      className="h-8 rounded-full bg-white px-3 text-xs font-bold text-[#5b2dcc]"
                    >
                      수정
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleDeleteTodo(todo.id)}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-sm font-black text-[#5b2dcc] transition hover:bg-[#4c22b8] hover:text-white"
                    aria-label="삭제"
                  >
                    ×
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
