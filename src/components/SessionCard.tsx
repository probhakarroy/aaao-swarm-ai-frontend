/**
 * SessionCard - Individual session display card in the dashboard grid.
 *
 * Shows session status, hardware type, model loaded, uptime, time-to-expiry,
 * and health status with color-coded indicators.
 */

import React, { useEffect } from "react";
import { useSessionStore } from "../store/sessionStore";
import { SessionCardData } from "../store/sessionStore";

type HardwareType = "cpu" | "gpu" | "tpu";

const hardwareColor: Record<HardwareType, string> = {
  cpu: "bg-blue-100 text-blue-800 border-blue-200",
  gpu: "bg-orange-100 text-orange-800 border-orange-200",
  tpu: "bg-purple-100 text-purple-800 border-purple-200",
};

function HardwareIcon({ type }: { type: HardwareType }) {
  const icons: Record<HardwareType, React.ReactNode> = {
    cpu: (
      <svg
        className="w-6 h-6 text-blue-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-label="CPU"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
    gpu: (
      <svg
        className="w-6 h-6 text-orange-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-label="GPU"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
    tpu: (
      <svg
        className="w-6 h-6 text-purple-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-label="TPU"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
  };
  return <span className="flex items-center">{icons[type]}</span>;
}

export const SessionCard: React.FC = ({
  session,
}: {
  session: SessionCardData;
}) => {
  const remainingMinutes =
    session.remainingSeconds !== null
      ? Math.max(0, Math.ceil(session.remainingSeconds / 60))
      : null;

  const expiryWarning =
    remainingMinutes !== null &&
    remainingMinutes <= 30 &&
    session.status !== "terminated";

  const statusConfig: Record<string, { bg: string; text: string }> = {
    healthy: { bg: "bg-green-100", text: "text-green-800" },
    draining: { bg: "bg-yellow-100", text: "text-yellow-800" },
    unhealthy: { bg: "bg-red-100", text: "text-red-800" },
    provisioning: { bg: "bg-blue-100", text: "text-blue-800" },
    bootstrapping: { bg: "bg-blue-100", text: "text-blue-800" },
    terminating: { bg: "bg-gray-100", text: "text-gray-800" },
    terminated: { bg: "bg-gray-100", text: "text-gray-800" },
  };

  const statusStyle = statusConfig[session.status] || {
    bg: "bg-gray-100",
    text: "text-gray-800",
  };

  return (
    <div
      className={`bg-white rounded-lg p-4 border ${hardwareColor[session.hardware]} shadow-sm transition-colors duration-300 ${
        expiryWarning ? "ring-2 ring-red-500/20" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <HardwareIcon type={session.hardware} />
          <div>
            <h3 className="font-medium truncate">{session.id}</h3>
            <p className="text-xs text-muted-foreground">
              {session.hardware.toUpperCase()} • {session.requestCount} requests
            </p>
          </div>
        </div>

        <span
          className={`px-2 py-1 text-xs font-semibold rounded ${statusStyle.bg} ${statusStyle.text}`}
        >
          {session.status}
        </span>
      </div>

      {/* Model info */}
      {session.modelId && (
        <div className="mt-2 text-sm">
          <span className="font-medium">Model:</span>
          <span className="ml-1 break-all">{session.modelId}</span>
        </div>
      )}

      {/* Uptime & Expiry */}
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-muted-foreground block">Uptime</span>
          <span className="font-medium">
            {session.requestCount > 0 ? "Active" : "Idle"}
          </span>
        </div>
        {session.remainingSeconds !== null && (
          <div>
            <span className="text-muted-foreground block">Expires</span>
            <span className="font-medium">
              {remainingMinutes !== null ? `${remainingMinutes}m` : "Unknown"}
            </span>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="mt-3 pt-3 border-t flex gap-2">
        <button
          onClick={() => {
            // Open deploy modal for this session via hash or callback
            window.dispatchEvent(
              new CustomEvent("deploy-session", { detail: { sessionId: session.id } })
            );
          }}
          className="flex-1 text-xs text-blue-600 hover:text-blue-800 flex items-center justify-center gap-1 py-1.5 rounded hover:bg-blue-50"
        >
          Deploy
        </button>
        <button
          onClick={() => useSessionStore.getState().terminateSession(session.id)}
          className="flex-1 text-xs text-red-600 hover:text-red-800 flex items-center justify-center gap-1 py-1.5 rounded hover:bg-red-50"
        >
          Terminate
        </button>
      </div>
    </div>
  );
};

/**
 * SessionGrid - Grid layout of session cards.
 *
 * Auto-layout responsive grid that adjusts based on screen size.
 * Pulls session data from the global session store.
 */
export const SessionGrid: React.FC = () => {
  const { sessions, loading, error } = useSessionStore();

  useEffect(() => {
    if (sessions.length === 0) {
      useSessionStore.getState().fetchSessions();
    }
  }, [sessions.length]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 min-h-[300px] items-center justify-center py-8">
        <div className="flex flex-col items-center gap-2">
          <div className="animate-spin w-8 h-8 border-2 border-current rounded-full"></div>
          <span className="text-sm text-muted-foreground">Loading sessions...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid grid-cols-1 min-h-[300px] items-center justify-center py-8 text-red-600">
        <span className="text-sm">{error}</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {sessions.map((session) => (
        <SessionCard key={session.id} session={session} />
      ))}
    </div>
  );
};
