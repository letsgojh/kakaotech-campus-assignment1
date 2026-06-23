import { NextRequest, NextResponse } from "next/server";
import type { Todo, TodoInput } from "@/app/todos/_lib/api";
import { getConfiguredBackendApiUrl } from "./_backend";

async function proxyBackendJsonResponse<T>(
  backendPath: string,
  init?: RequestInit,
): Promise<NextResponse<T | { message: string }>> {
  try {
    // API Routes keep the backend URL on the server and normalize FastAPI
    // responses into responses the frontend can consume.
    const response = await fetch(`${getConfiguredBackendApiUrl()}${backendPath}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: "FastAPI request failed" },
        { status: response.status },
      );
    }

    return NextResponse.json((await response.json()) as T, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { message: "FastAPI server is not available" },
      { status: 502 },
    );
  }
}

export async function GET(request: NextRequest) {
  const backendSearchParams = new URLSearchParams();

  for (const queryName of ["date", "filter", "search"]) {
    const queryValue = request.nextUrl.searchParams.get(queryName);

    if (queryValue) {
      backendSearchParams.set(queryName, queryValue);
    }
  }

  const queryText = backendSearchParams.toString();
  const backendPath = queryText ? `/todos?${queryText}` : "/todos";

  return proxyBackendJsonResponse<Todo[]>(backendPath);
}

export async function POST(request: NextRequest) {
  const todo = (await request.json()) as TodoInput;

  return proxyBackendJsonResponse<Todo>("/todos", {
    method: "POST",
    body: JSON.stringify(todo),
  });
}
