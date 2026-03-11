import { UserModel } from "./user.model.js";
import { hashPassword, comparePassword, generateToken } from "../../authUtils.js";
import { ValidationError, ConflictError, UnauthorizedError } from "../../errors/AppError.js";
import { AuthResponse } from "./user.types.js";

export class UserService {
  static async register(username: string, email: string, password: string): Promise<AuthResponse> {
    // Validation
    if (!username || !email || !password) {
      throw new ValidationError("Username, email, and password are required");
    }

    if (password.length < 6) {
      throw new ValidationError("Password must be at least 6 characters");
    }

    // Check if user exists
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      throw new ConflictError("User with this email already exists");
    }

    // Create user
    const passwordHash = await hashPassword(password);
    const user = await UserModel.create({ username, email, passwordHash });
    const token = generateToken(user.id, user.email);

    return { token, user };
  }

  static async login(email: string, password: string): Promise<AuthResponse> {
    // Validation
    if (!email || !password) {
      throw new ValidationError("Email and password are required");
    }

    // Find user
    const user = await UserModel.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError("Invalid credentials");
    }

    // Verify password
    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const token = generateToken(user.id, user.email);
    
    // Remove password hash from response
    const { password_hash, ...userWithoutPassword } = user;

    return { token, user: userWithoutPassword };
  }

  static async getProfile(userId: number) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new UnauthorizedError("User not found");
    }
    return user;
  }
}
