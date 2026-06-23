import { NextRequest, NextResponse } from "next/server";
import type { Todo, TodoUpdateInput } from "@/app/todos/_lib/api";
import { getConfiguredBackendApiUrl } from "../_backend";

type TodoRouteContext = {
  params: Promise<{
    todoId: string;
  }>;
};

async function fetchTodoListFromBackend(): Promise<Todo[]> {
  const response = await fetch(`${getConfiguredBackendApiUrl()}/todos`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("FastAPI request failed");
  }

  return response.json() as Promise<Todo[]>;
}

export async function GET(_request: NextRequest, { params }: TodoRouteContext) {
  try {
    const { todoId } = await params;
    // The FastAPI spec for this assignment has list/update/delete only, so
    // this route derives a single Todo from the list endpoint for the edit page.
    const todos = await fetchTodoListFromBackend();
    const todo = todos.find((item) => String(item.id) === todoId);

    if (!todo) {
      return NextResponse.json({ message: "Todo not found" }, { status: 404 });
    }

    return NextResponse.json(todo);
  } catch {
    return NextResponse.json(
      { message: "FastAPI server is not available" },
      { status: 502 },
    );
  }
}

export async function PUT(request: NextRequest, { params }: TodoRouteContext) {
  return updateTodo(request, { params }, "PUT");
}

export async function PATCH(request: NextRequest, { params }: TodoRouteContext) {
  return updateTodo(request, { params }, "PATCH");
}

async function updateTodo(
  request: NextRequest,
  { params }: TodoRouteContext,
  method: "PUT" | "PATCH",
) {
  try {
    const { todoId } = await params;
    const todo = (await request.json()) as TodoUpdateInput;
    const response = await fetch(`${getConfiguredBackendApiUrl()}/todos/${todoId}`, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(todo),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: "FastAPI request failed" },
        { status: response.status },
      );
    }

    return NextResponse.json((await response.json()) as Todo);
  } catch {
    return NextResponse.json(
      { message: "FastAPI server is not available" },
      { status: 502 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: TodoRouteContext,
) {
  try {
    const { todoId } = await params;
    const response = await fetch(`${getConfiguredBackendApiUrl()}/todos/${todoId}`, {
      method: "DELETE",
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: "FastAPI request failed" },
        { status: response.status },
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json(
      { message: "FastAPI server is not available" },
      { status: 502 },
    );
  }
}
