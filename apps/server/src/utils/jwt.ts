import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import { config } from "./config.js";

export type JwtPayload = {
  userId: string;
  role: Role;
};

export function signToken(payload: JwtPayload) {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  return jwt.verify(token, config.jwtSecret) as JwtPayload;
}
