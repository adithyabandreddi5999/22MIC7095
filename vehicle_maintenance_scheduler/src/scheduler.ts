import fs from "node:fs";
import path from "node:path";
import { Log } from "../../logging_middleware/logger";
import { getProtected } from "./apiClient";
import { solveKnapsack } from "./knapsack";
import type { Depot, VehicleTask } from "./types";
import { ensureDirectory, numberFrom, resolveOutputDir, toArray } from "./utils";

const depotsEndpoint = "/depots";
const vehiclesEndpoint = "/vehicles";
const credentialsPath = path.resolve(__dirname, "..", "..", "notification_app_be", "evaluation_credentials.json");
const outputDir = resolveOutputDir(__dirname);

interface SeedDepotResponse {
  id?: string;
  ID?: string;
  mechanicHours?: number | string;
  MechanicHours?: number | string;
  hours?: number | string;
  capacity?: number | string;
}

interface SeedVehicleResponse {
  taskId?: string;
  TaskID?: string;
  duration?: number | string;
  Duration?: number | string;
  impact?: number | string;
  Impact?: number | string;
  tasks?: unknown[];
}

function normalizeDepots(payload: unknown): Depot[] {
  return toArray(payload)
    .filter((item): item is SeedDepotResponse => Boolean(item) && typeof item === "object")
    .map((item, index) => ({
      id: String(item.id ?? item.ID ?? `depot-${index + 1}`),
      mechanicHours: numberFrom(item.mechanicHours ?? item.MechanicHours ?? item.hours ?? item.capacity, 0),
    }));
}

function normalizeVehicleTasks(payload: unknown): VehicleTask[] {
  const items = toArray(payload);
  const tasks: VehicleTask[] = [];

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    if (!item || typeof item !== "object") {
      continue;
    }

    const record = item as SeedVehicleResponse;
    const nestedTasks = Array.isArray(record.tasks) ? record.tasks : [];

    if (nestedTasks.length > 0) {
      for (let nestedIndex = 0; nestedIndex < nestedTasks.length; nestedIndex += 1) {
        const nested = nestedTasks[nestedIndex];
        if (!nested || typeof nested !== "object") {
          continue;
        }

        const nestedRecord = nested as SeedVehicleResponse;
        tasks.push({
          taskId: String(nestedRecord.taskId ?? nestedRecord.TaskID ?? `${index + 1}-${nestedIndex + 1}`),
          duration: numberFrom(nestedRecord.duration ?? nestedRecord.Duration, 0),
          impact: numberFrom(nestedRecord.impact ?? nestedRecord.Impact, 0),
          raw: nested,
        });
      }
      continue;
    }

    tasks.push({
      taskId: String(record.taskId ?? record.TaskID ?? index + 1),
      duration: numberFrom(record.duration ?? record.Duration, 0),
      impact: numberFrom(record.impact ?? record.Impact, 0),
      raw: item,
    });
  }

  return tasks.filter((task) => task.duration > 0);
}

function totalMechanicHours(depots: Depot[]): number {
  return depots.reduce((sum, depot) => sum + depot.mechanicHours, 0);
}

export async function runScheduler(): Promise<void> {
  ensureDirectory(outputDir);
  await Log("backend", "info", "controller", "Fetching depot and vehicle data");

  const [depotsResponse, vehiclesResponse] = await Promise.all([
    getProtected<unknown>(depotsEndpoint, credentialsPath),
    getProtected<unknown>(vehiclesEndpoint, credentialsPath),
  ]);

  fs.writeFileSync(path.join(outputDir, "depots-response.json"), JSON.stringify(depotsResponse, null, 2));
  fs.writeFileSync(path.join(outputDir, "vehicles-response.json"), JSON.stringify(vehiclesResponse, null, 2));

  const depots = normalizeDepots(depotsResponse);
  const tasks = normalizeVehicleTasks(vehiclesResponse);
  const capacity = totalMechanicHours(depots);
  const selectedTasks = solveKnapsack(tasks, capacity);
  const usedHours = selectedTasks.reduce((sum, task) => sum + task.duration, 0);
  const totalImpact = selectedTasks.reduce((sum, task) => sum + task.impact, 0);

  const result = {
    depotsCount: depots.length,
    tasksCount: tasks.length,
    mechanicHours: capacity,
    usedHours,
    totalImpact,
    selectedTasks,
  };

  fs.writeFileSync(path.join(outputDir, "knapsack-result.json"), JSON.stringify(result, null, 2));
  fs.writeFileSync(
    path.join(outputDir, "summary.txt"),
    [
      `Depots: ${result.depotsCount}`,
      `Tasks: ${result.tasksCount}`,
      `Mechanic Hours: ${result.mechanicHours}`,
      `Used Hours: ${result.usedHours}`,
      `Total Impact: ${result.totalImpact}`,
    ].join("\n"),
  );

  await Log("backend", "info", "service", "Vehicle maintenance scheduling completed");
}
