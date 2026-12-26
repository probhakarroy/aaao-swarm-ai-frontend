/**
 * API client for AAAO Swarm AI Backend
 *
 * Base axios instance configured to talk to the FastAPI backend.
 * All endpoints are under /api/v1 prefix.
 */

import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

/** Session endpoints */
export const sessionsApi = {
  list: () => api.get("/api/v1/sessions"),
  status: (id: string) => api.get(`/api/v1/sessions/${id}/status`),
  spin: () => api.post("/api/v1/sessions"),
  terminate: (id: string) => api.delete(`/api/v1/sessions/${id}`),
};

/** Model endpoints */
export const modelsApi = {
  list: () => api.get("/api/v1/models"),
  deploy: (modelId: string, hardware: string) =>
    api.post("/api/v1/models/deploy", { model_id: modelId, hardware }),
};

/** Inference endpoint */
export const inferenceApi = {
  completions: () => api.post("/api/v1/inference/chat/completions"),
};

/** Health endpoint */
export const healthApi = {
  check: () => api.get("/api/v1/health"),
};