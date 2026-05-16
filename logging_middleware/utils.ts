import fs from "node:fs";
import path from "node:path";

export type LogStack = "backend" | "frontend";
export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

export interface LogPayload {
  stack: LogStack;
  level: LogLevel;
  package: string;
  message: string;
}

export function normalizeLogLevel(level: string): LogLevel {
  const allowed: LogLevel[] = ["debug", "info", "warn", "error", "fatal"];
  const normalized = level.toLowerCase() as LogLevel;
  return allowed.includes(normalized) ? normalized : "info";
}

export function buildLogPayload(
  stack: LogStack,
  level: LogLevel,
  packageName: string,
  message: string,
): LogPayload {
  return {
    stack,
    level,
    package: packageName,
    message,
  };
}

export function getBearerToken(): string {
  const envToken = process.env.EVALUATION_ACCESS_TOKEN || process.env.LOGGING_BEARER_TOKEN || process.env.ACCESS_TOKEN;
  if (envToken) {
    return envToken;
  }

  const candidatePaths = [
    path.resolve(process.cwd(), "evaluation_credentials.json"),
    path.resolve(process.cwd(), "notification_app_be", "evaluation_credentials.json"),
    path.resolve(process.cwd(), "..", "notification_app_be", "evaluation_credentials.json"),
    path.resolve(__dirname, "..", "notification_app_be", "evaluation_credentials.json"),
    path.resolve(__dirname, "..", "evaluation_credentials.json"),
  ];

  for (const filePath of candidatePaths) {
    if (!fs.existsSync(filePath)) {
      continue;
    }

    try {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as { access_token?: string };
      if (parsed.access_token) {
        return parsed.access_token;
      }
    } catch {
      // Ignore invalid or unreadable files and continue searching.
    }
  }

  throw new Error("Missing Bearer token. Set EVALUATION_ACCESS_TOKEN or create evaluation_credentials.json.");
}
