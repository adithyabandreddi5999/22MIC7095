import fs from "node:fs";
import path from "node:path";
import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://4.224.186.213/evaluation-service",
  timeout: 15000,
});

function getBearerToken(): string {
  const envToken = process.env.EVALUATION_ACCESS_TOKEN || process.env.ACCESS_TOKEN;
  if (envToken) return envToken;

  const credPath = path.resolve(process.cwd(), "notification_app_be", "evaluation_credentials.json");
  if (fs.existsSync(credPath)) {
    const data = JSON.parse(fs.readFileSync(credPath, "utf8")) as { access_token?: string };
    if (data.access_token) return data.access_token;
  }

  throw new Error("Bearer token not found");
}

export async function Log(stack: string, level: string, packageName: string, message: string): Promise<void> {
  try {
    const token = getBearerToken();
    await apiClient.post("/logs", {
      stack,
      level,
      package: packageName,
      message,
    }, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // Logging errors should not break the app
  }
}
