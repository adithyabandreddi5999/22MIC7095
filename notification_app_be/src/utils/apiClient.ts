import axios from "axios";
import { config } from "./config";
import { getBearerToken } from "./auth";

const apiClient = axios.create({
  baseURL: config.evaluationBaseUrl,
  timeout: 15000,
});

function authHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${getBearerToken()}`,
    "Content-Type": "application/json",
  };
}

export async function getProtected<T>(url: string): Promise<T> {
  const response = await apiClient.get<T>(url, { headers: authHeaders() });
  return response.data;
}

export async function postProtected<T>(url: string, body: unknown): Promise<T> {
  const response = await apiClient.post<T>(url, body, { headers: authHeaders() });
  return response.data;
}

export async function patchProtected<T>(url: string, body: unknown): Promise<T> {
  const response = await apiClient.patch<T>(url, body, { headers: authHeaders() });
  return response.data;
}

export async function deleteProtected<T>(url: string): Promise<T> {
  const response = await apiClient.delete<T>(url, { headers: authHeaders() });
  return response.data;
}
