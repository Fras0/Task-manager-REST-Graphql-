// Task entity types

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  user_id: number;
  created_at: Date;
}

export interface TaskCreateInput {
  title: string;
  description: string;
  userId: number;
  status?: string;
}

export interface TaskUpdateInput {
  title?: string;
  description?: string;
  status?: string;
}

export interface CreateTaskArgs {
  title: string;
  description?: string;
}

export interface UpdateTaskArgs {
  id: string;
  title?: string;
  description?: string;
  status?: string;
}

export interface DeleteTaskArgs {
  id: string;
}
