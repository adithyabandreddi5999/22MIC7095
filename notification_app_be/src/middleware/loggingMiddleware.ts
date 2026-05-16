import type { NextFunction, Request, Response } from "express";
import { Log } from "../../../logging_middleware/logger";

export async function requestLogger(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const details = `${req.method} ${req.originalUrl}`;

  await Log("backend", "info", "middleware", `Incoming request: ${details}`).catch(() => undefined);

  next();
}
