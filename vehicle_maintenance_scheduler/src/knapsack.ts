import type { SelectedTask, VehicleTask } from "./types";

export function solveKnapsack(tasks: VehicleTask[], capacity: number): SelectedTask[] {
  const maxCapacity = Math.max(0, Math.floor(capacity));
  const itemCount = tasks.length;
  const dp: number[][] = Array.from({ length: itemCount + 1 }, () => Array<number>(maxCapacity + 1).fill(0));

  for (let i = 1; i <= itemCount; i += 1) {
    const current = tasks[i - 1];
    const weight = Math.min(maxCapacity, Math.max(0, Math.floor(current.duration)));

    for (let w = 0; w <= maxCapacity; w += 1) {
      if (weight <= w) {
        dp[i][w] = Math.max(dp[i - 1][w], current.impact + dp[i - 1][w - weight]);
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  const selected: SelectedTask[] = [];
  let remainingCapacity = maxCapacity;

  for (let i = itemCount; i > 0; i -= 1) {
    if (dp[i][remainingCapacity] !== dp[i - 1][remainingCapacity]) {
      const current = tasks[i - 1];
      selected.push({ ...current, chosen: true });
      remainingCapacity -= Math.min(maxCapacity, Math.max(0, Math.floor(current.duration)));
    }
  }

  return selected.reverse();
}
