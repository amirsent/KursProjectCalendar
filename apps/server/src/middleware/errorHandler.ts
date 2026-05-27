import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: "Некорректные данные",
      issues: error.issues
    });
  }

  if (error instanceof Error && error.message === "SLOT_NOT_AVAILABLE") {
    return res.status(409).json({ message: "Этот слот уже недоступен" });
  }

  console.error(error);
  return res.status(500).json({ message: "Внутренняя ошибка сервера" });
}
