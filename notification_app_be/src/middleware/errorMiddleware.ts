import type { NextFunction, Request, Response } from "express";
import { Log } from "../../../logging_middleware/logger";
import { AppError } from "../utils/appError";

export async function notFoundMiddleware(req: Request, _res: Response, next: NextFunction): Promise<void> {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export async function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction): Promise<void> {
  const message = err instanceof Error ? err.message : "Unknown server error";
  const statusCode = err instanceof AppError ? err.statusCode : 500;

  await Log("backend", statusCode >= 500 ? "error" : "warn", "middleware", message).catch(() => undefined);

  res.status(statusCode).json({
    message,
  });
}
