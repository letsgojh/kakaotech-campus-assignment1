export type Todo = {
  id: number;
  title: string;
  completed: boolean;
  date: string;
  created_at?: string | null;
};

export type TodoInput = {
  title: string;
  completed?: boolean;
  date: string;
};

export type TodoUpdateInput = {
  title?: string;
  completed?: boolean;
  date?: string;
};
