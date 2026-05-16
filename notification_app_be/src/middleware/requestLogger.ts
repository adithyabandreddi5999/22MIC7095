import type { NextFunction, Request, Response } from "express";
import { Log } from "../../../logging_middleware/logger";

export async function requestLogger(req: Request, _res: Response, next: NextFunction): Promise<void> {
  await Log("backend", "info", "middleware", `Incoming request: ${req.method} ${req.originalUrl}`).catch(() => undefined);
  next();
}
