import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../utils/prisma.js";
import { signToken } from "../utils/jwt.js";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  phone: z.string().optional(),
  role: z.nativeEnum(Role).default(Role.CLIENT),
  businessName: z.string().optional(),
  businessCategory: z.string().optional(),
  businessLogoUrl: z.preprocess((value) => (value === "" ? undefined : value), z.string().url().optional())
}).superRefine((data, ctx) => {
  if (data.role !== Role.ADMIN) {
    return;
  }

  if (!data.businessName?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Название компании обязательно для администратора",
      path: ["businessName"]
    });
  }

  if (!data.businessLogoUrl?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Логотип компании обязателен для администратора",
      path: ["businessLogoUrl"]
    });
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function publicUser(user: { id: string; email: string; name: string; role: Role; phone: string | null }) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone
  };
}

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });

  if (existing) {
    return res.status(409).json({ message: "Пользователь с таким email уже существует" });
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      name: data.name,
      phone: data.phone,
      role: data.role,
      business:
        data.role === Role.ADMIN
          ? {
            create: {
                name: data.businessName!,
                category: data.businessCategory || "Услуги",
                logoUrl: data.businessLogoUrl!
              }
            }
          : undefined
    },
    select: { id: true, email: true, name: true, role: true, phone: true }
  });

  return res.status(201).json({
    user: publicUser(user),
    token: signToken({ userId: user.id, role: user.role })
  });
}

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email } });

  if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
    return res.status(401).json({ message: "Неверный email или пароль" });
  }

  return res.json({
    user: publicUser(user),
    token: signToken({ userId: user.id, role: user.role })
  });
}

export async function me(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: "Требуется авторизация" });
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, name: true, role: true, phone: true }
  });

  return res.json({ user });
}
