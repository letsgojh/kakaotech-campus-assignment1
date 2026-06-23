"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Todo, TodoInput } from "./_lib/api";

export type TodoFilter = "all" | "active" | "completed";

export type TodoListQuery = {
  filter?: TodoFilter;
  search?: string;
  date?: string;
};

function getTodayText() {
  return new Date().toISOString().slice(0, 10);
}

async function buildCurrentAppBaseUrl() {
  const headersList = await headers();
  const host = headersList.get("host");
  const protocol = headersList.get("x-forwarded-proto") ?? "http";

  if (!host) {
    throw new Error("Request host header is required");
  }

  return `${protocol}://${host}`;
}

async function requestNextTodoApi<T>(apiPath: string, init?: RequestInit): Promise<T> {
  const appBaseUrl = await buildCurrentAppBaseUrl();

  // Server Actions cannot call a relative route directly, so build an absolute
  // URL from the current request and then call the Next.js API Route.
  const response = await fetch(`${appBaseUrl}${apiPath}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Todo API request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function parseTodoFormData(formData: FormData): TodoInput {
  const title = String(formData.get("title") ?? "").trim();

  if (!title) {
    throw new Error("Todo title is required");
  }

  return {
    title,
    completed: formData.get("completed") === "on",
    date: String(formData.get("date") ?? getTodayText()),
  };
}

export async function fetchTodoListAction(query: TodoListQuery = {}): Promise<Todo[]> {
  const searchParams = new URLSearchParams();

  if (query.date) {
    searchParams.set("date", query.date);
  }

  if (query.filter && query.filter !== "all") {
    searchParams.set("filter", query.filter);
  }

  const searchKeyword = query.search?.trim();
  if (searchKeyword) {
    searchParams.set("search", searchKeyword);
  }

  const queryText = searchParams.toString();

  return requestNextTodoApi<Todo[]>(queryText ? `/api/todos?${queryText}` : "/api/todos");
}

export async function fetchTodoByIdAction(todoId: string): Promise<Todo | null> {
  const appBaseUrl = await buildCurrentAppBaseUrl();

  // The FastAPI backend does not expose a single-todo GET endpoint, so the
  // API Route handles that lookup and returns 404 when the item is missing.
  const response = await fetch(`${appBaseUrl}/api/todos/${todoId}`, {
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Todo API request failed: ${response.status}`);
  }

  return response.json() as Promise<Todo>;
}

export async function createTodoAction(formData: FormData) {
  await requestNextTodoApi<Todo>("/api/todos", {
    method: "POST",
    body: JSON.stringify(parseTodoFormData(formData)),
  });

  revalidatePath("/todos");
  redirect("/todos");
}

export async function updateTodoAction(formData: FormData) {
  const todoId = Number(formData.get("todoId"));

  if (!Number.isInteger(todoId)) {
    throw new Error("Todo id is required");
  }

  await requestNextTodoApi<Todo>(`/api/todos/${todoId}`, {
    method: "PUT",
    body: JSON.stringify(parseTodoFormData(formData)),
  });

  revalidatePath("/todos");
  revalidatePath(`/todos/${todoId}`);
  redirect("/todos");
}

export async function deleteTodoAction(formData: FormData) {
  const todoId = Number(formData.get("todoId"));

  if (!Number.isInteger(todoId)) {
    throw new Error("Todo id is required");
  }

  await requestNextTodoApi<void>(`/api/todos/${todoId}`, {
    method: "DELETE",
  });

  revalidatePath("/todos");
}
