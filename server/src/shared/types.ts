// Shared types across modules

export interface MyContext {
  user?: {
    userId: number;
    email: string;
  } | null;
}
