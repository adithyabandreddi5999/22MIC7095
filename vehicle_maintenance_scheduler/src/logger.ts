import fs from "node:fs";
import path from "node:path";

const LOG_ENDPOINT = "http://4.224.186.213/evaluation-service/logs";

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogPayload {
  stack: string;
  level: LogLevel | string;
  package: string;
  message: string;
}

function getBearerToken(): string {
  const envToken = process.env.EVALUATION_ACCESS_TOKEN || process.env.ACCESS_TOKEN;

  if (envToken) {
    return envToken;
  }

  const candidatePaths = [
    path.resolve(process.cwd(), "..", "notification_app_be", "evaluation_credentials.json"),
    path.resolve(__dirname, "..", "..", "notification_app_be", "evaluation_credentials.json"),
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
      // Ignore and continue.
    }
  }

  throw new Error("Missing Bearer token. Set EVALUATION_ACCESS_TOKEN or keep evaluation_credentials.json available.");
}

export async function Log(stack: string, level: LogLevel, packageName: string, message: string): Promise<void> {
  const token = getBearerToken();

  const payload: LogPayload = {
    stack,
    level,
    package: packageName,
    message,
  };

  const response = await fetch(LOG_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`Logging failed: ${response.status} ${response.statusText}${errorText ? ` - ${errorText}` : ""}`);
  }
}