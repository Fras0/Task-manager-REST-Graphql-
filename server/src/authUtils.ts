import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SERCRET = process.env.JWT_SECRET || "fallback_secret";

export const hashPassword = async (password: string) => {
  return await bcrypt.hash(password, 10);
};

export const comparePassword = async (password: string, hash: string) => {
  return await bcrypt.compare(password, hash);
};

export const generateToken = (userId: number, email: string) => {
  return jwt.sign({ userId, email }, JWT_SERCRET, { expiresIn: "1h" });
};

export const getAuth = (req: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.split(" ")[1];
  try {
    return jwt.verify(token, JWT_SERCRET);
  } catch (err) {
    return null;
  }
};
