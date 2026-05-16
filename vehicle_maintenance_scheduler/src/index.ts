import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import axios from "axios";
import { Log } from "../../logging_middleware/logger";

const apiClient = axios.create({
  baseURL: process.env.EVALUATION_API_BASE_URL || "http://4.224.186.213/evaluation-service",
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

async function fetchAPI(endpoint: string): Promise<any> {
  const token = getBearerToken();
  const response = await apiClient.get(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

function toArray(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    for (const key of ["data", "items", "depots", "vehicles", "tasks"]) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  return [];
}

function toNumber(val: any, def = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : def;
}

// Simple 0/1 Knapsack DP
function knapsack(tasks: any[], capacity: number): any[] {
  const n = tasks.length;
  const cap = Math.floor(capacity);
  const dp = Array(n + 1).fill(null).map(() => Array(cap + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const duration = Math.floor(tasks[i - 1].duration || 0);
    const impact = Math.floor(tasks[i - 1].impact || 0);
    
    for (let w = 0; w <= cap; w++) {
      if (duration <= w) {
        dp[i][w] = Math.max(dp[i - 1][w], impact + dp[i - 1][w - duration]);
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  // Backtrack to find selected tasks
  const selected = [];
  let w = cap;
  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selected.push(tasks[i - 1]);
      w -= Math.floor(tasks[i - 1].duration || 0);
    }
  }
  return selected;
}

async function main(): Promise<void> {
  const outputDir = path.resolve(__dirname, "..", "output");
  fs.mkdirSync(outputDir, { recursive: true });

  await Log("backend", "info", "app", "Starting vehicle maintenance scheduler");

  // Fetch data
  const depotsData = await fetchAPI("/depots");
  const vehiclesData = await fetchAPI("/vehicles");

  fs.writeFileSync(path.join(outputDir, "depots-response.json"), JSON.stringify(depotsData, null, 2));
  fs.writeFileSync(path.join(outputDir, "vehicles-response.json"), JSON.stringify(vehiclesData, null, 2));

  const depots = toArray(depotsData);
  const vehicles = toArray(vehiclesData);

  // Extract tasks from vehicles
  const tasks = vehicles.flatMap((v: any) => {
    if (Array.isArray(v.tasks)) return v.tasks;
    return [v];
  }).map((t: any) => ({
    taskId: t.taskId || t.id || t.name,
    duration: toNumber(t.duration || t.hours),
    impact: toNumber(t.impact || t.score),
  })).filter((t: any) => t.duration > 0);

  // Sum mechanic hours
  const totalHours = depots.reduce((sum: number, d: any) => sum + toNumber(d.mechanicHours || d.hours), 0);

  // Solve knapsack
  const selected = knapsack(tasks, totalHours);
  const usedHours = selected.reduce((sum: number, t: any) => sum + toNumber(t.duration), 0);
  const totalImpact = selected.reduce((sum: number, t: any) => sum + toNumber(t.impact), 0);

  const result = {
    depots: depots.length,
    tasks: tasks.length,
    mechanicHours: totalHours,
    selected: selected.length,
    usedHours,
    totalImpact,
    selectedTasks: selected,
  };

  fs.writeFileSync(path.join(outputDir, "result.json"), JSON.stringify(result, null, 2));
  fs.writeFileSync(
    path.join(outputDir, "summary.txt"),
    `Depots: ${result.depots}\nTasks: ${result.tasks}\nSelected: ${result.selected}\nImpact: ${result.totalImpact}\n`,
  );

  await Log("backend", "info", "app", "Scheduler completed");
  console.log(JSON.stringify(result, null, 2));
}

main().catch(async (error) => {
  await Log("backend", "error", "app", error.message).catch(() => {});
  process.exit(1);
});
