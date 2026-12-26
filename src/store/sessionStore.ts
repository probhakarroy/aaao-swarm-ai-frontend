/**
 * Session state management for AAAO Swarm AI Frontend.
 *
 * Uses a simple reactive store to track Kaggle kernel session state,
 * health, and deployment queue. Can be replaced with Redux or
 * Zustand in a future refactor.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import axios from "axios";

type HardwareType = "cpu" | "gpu" | "tpu";

type SessionStatus =
  | "provisioning"
  | "bootstrapping"
  | "healthy"
  | "draining"
  | "unhealthy"
  | "terminated";

export interface SessionCardData {
  id: string;
  kernelId: string;
  hardware: HardwareType;
  modelId: string | null;
  status: SessionStatus;
  endpointUrl: string | null;
  remainingSeconds: number | null;
  requestCount: number;
  isCustomModel: boolean;
  tags: string | null;
  createdAt: string;
  expiresAt: string | null;
}

export interface SessionStoreState {
  sessions: SessionCardData[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchSessions: () => Promise<void>;
  refreshSession: (sessionId: string) => Promise<void>;
  spinCpuSession: () => Promise<void>;
  terminateSession: (sessionId: string) => Promise<void>;
  setSessions: (sessions: SessionCardData[]) => void;
  clearError: () => void;
}

export const useSessionStore = create<SessionStoreState>()(
  persist(
    (set, get) => ({
      sessions: [],
      loading: false,
      error: null,

      fetchSessions: async () => {
        set({ loading: true, error: null });
        try {
          const response = await axios.get("/api/v1/sessions");
          const sessions: SessionCardData[] = response.data.sessions.map(
            (s: any) => ({
              id: s.id,
              kernelId: s.kernel_id || "",
              hardware: s.hardware,
              modelId: s.model_id || null,
              status: s.status,
              endpointUrl: s.endpoint_url || null,
              remainingSeconds: s.remaining_seconds ?? null,
              requestCount: s.request_count || 0,
              isCustomModel: s.is_custom_model || false,
              tags: s.tags || null,
              createdAt: s.created_at || new Date().toISOString(),
              expiresAt: s.expires_at || null,
            })
          );
          set({ sessions, loading: false });
        } catch (err: any) {
          set({
            error: err.message || "Failed to fetch sessions",
            loading: false,
          });
        }
      },

      refreshSession: async (sessionId: string) => {
        set({ loading: true, error: null });
        try {
          const response = await axios.get(
            `/api/v1/sessions/${sessionId}/status`
          );
          const s = response.data;
          // Update in store
          set({
            sessions: get().sessions.map((s) =>
              s.id === sessionId
                ? {
                    ...s,
                    status: s.status,
                    remainingSeconds: s.remaining_seconds ?? null,
                    endpointUrl: s.endpoint_url || null,
                  }
                : s
            ),
          });
        } catch (err: any) {
          set({
            error: err.message || "Failed to refresh session",
            loading: false,
          });
        }
      },

      spinCpuSession: async () => {
        set({ loading: true, error: null });
        try {
          const response = await axios.post("/api/v1/sessions");
          // Refresh session list after spin
          await get().fetchSessions();
        } catch (err: any) {
          set({ error: err.message || "Failed to spin session", loading: false });
        }
      },

      terminateSession: async (sessionId: string) => {
        set({ loading: true, error: null });
        try {
          await axios.delete(`/api/v1/sessions/${sessionId}`);
          // Remove from local state
          set({
            sessions: get().sessions.filter((s) => s.id !== sessionId),
          });
        } catch (err: any) {
          set({
            error: err.message || "Failed to terminate session",
            loading: false,
          });
        }
      },

      setSessions: (sessions: SessionCardData[]) =>
        set({ sessions, loading: false }),

      clearError: () => set({ error: null }),
    }),
    {
      name: "aaao-session-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);