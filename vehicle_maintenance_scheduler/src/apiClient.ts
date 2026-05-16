import axios from "axios";
import { readBearerToken } from "./utils";

const apiBaseUrl = process.env.EVALUATION_API_BASE_URL || "http://4.224.186.213/evaluation-service";
const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
});

function authHeaders(credentialsPath: string): Record<string, string> {
  return {
    Authorization: `Bearer ${readBearerToken(credentialsPath)}`,
    "Content-Type": "application/json",
  };
}

export async function getProtected<T>(endpoint: string, credentialsPath: string): Promise<T> {
  const response = await apiClient.get<T>(endpoint, { headers: authHeaders(credentialsPath) });
  return response.data;
}
