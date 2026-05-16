import axios from "axios";
import type { LogPayload } from "./utils";

const loggingClient = axios.create({
  baseURL: "http://4.224.186.213/evaluation-service",
  timeout: 15000,
});

export async function postLog(payload: LogPayload, token: string): Promise<void> {
  await loggingClient.post("/logs", payload, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
}
