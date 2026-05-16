export interface Depot {
  id: string;
  mechanicHours: number;
}

export interface VehicleTask {
  taskId: string;
  duration: number;
  impact: number;
  raw: unknown;
}

export interface SelectedTask extends VehicleTask {
  chosen: true;
}
