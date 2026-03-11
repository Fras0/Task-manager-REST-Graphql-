// User entity types

export interface User {
  id: number;
  username: string;
  email: string;
  password_hash?: string;
  created_at: Date;
}

export interface UserCreateInput {
  username: string;
  email: string;
  passwordHash: string;
}

export interface AuthUser {
  userId: number;
  email: string;
}

export interface RegisterArgs {
  username: string;
  email: string;
  password: string;
}

export interface LoginArgs {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
