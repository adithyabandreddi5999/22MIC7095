import fs from "node:fs";
import path from "node:path";

export function ensureDirectory(directoryPath: string): void {
  fs.mkdirSync(directoryPath, { recursive: true });
}

export function readBearerToken(credentialsPath: string): string {
  const envToken = process.env.EVALUATION_ACCESS_TOKEN || process.env.ACCESS_TOKEN;
  if (envToken) {
    return envToken;
  }

  if (fs.existsSync(credentialsPath)) {
    const parsed = JSON.parse(fs.readFileSync(credentialsPath, "utf8")) as { access_token?: string };
    if (parsed.access_token) {
      return parsed.access_token;
    }
  }

  throw new Error("Bearer token not found. Set EVALUATION_ACCESS_TOKEN or ensure evaluation_credentials.json exists.");
}

export function numberFrom(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return fallback;
}

export function toArray(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of ["data", "items", "depots", "vehicles", "tasks", "result"] as const) {
      const candidate = record[key];
      if (Array.isArray(candidate)) {
        return candidate;
      }
    }
  }

  return [];
}

export function resolveOutputDir(rootDir: string): string {
  return path.resolve(rootDir, "..", "output");
}
