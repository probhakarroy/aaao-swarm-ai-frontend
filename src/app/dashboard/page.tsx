/** AAAO Swarm AI Dashboard Page
 *
 * Main dashboard combining:
 * - Session Grid: Real-time cards showing each Kaggle session
 * - Ad-hoc Deployment: Form to deploy models on demand
 * - Model Marketplace: Browse and deploy open LLMs
 * - Metrics Panel: Inference latency, tokens/second, error rates
 */

import React, { useEffect } from "react";
import { useSessionStore } from "../../store/sessionStore";
import { SessionGrid } from "../../components/SessionCard";
import { DeployModal } from "../../components/DeployModal";
import { ModelMarketplace } from "../../components/ModelMarketplace";
import { MetricsChart } from "../../components/MetricsChart";
import { useRouter } from "next/navigation";

export const DashboardPage: React.FC = () => {
  const router = useRouter();
  const { sessions, loading, error, fetchSessions, spinCpuSession } =
    useSessionStore();

  useEffect(() => {
    if (sessions.length === 0) {
      fetchSessions();
    }
  }, [sessions.length, fetchSessions]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-b-2 border-current mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold">Loading Dashboard</h2>
          <p className="text-muted-foreground">Initializing session grid...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background p-8 text-red-600">
        <h2 className="text-2xl font-bold mb-4">Error</h2>
        <p>{error}</p>
        <button
          onClick={() => fetchSessions()}
          className="mt-4 inline-block px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b border-border px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded bg-primary-100 flex items-center justify-center">
              <svg
                className="h-6 w-6 text-primary-600"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <h1 className="text-xl font-medium">AAAO Swarm AI</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => spinCpuSession()}
              className="text-sm px-3 py-1 bg-primary-100 text-primary-800 rounded hover:bg-primary-200"
            >
              Spin CPU Session
            </button>
            <button
              onClick={() => router.push("/")}
              className="text-sm text-muted-foreground hover:text-primary-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left column: Session Grid + Controls */}
          <div className="space-y-4">
            <SessionGrid />

            {/* Session Controls */}
            <div className="bg-card p-4 rounded-lg border">
              <h3 className="font-semibold mb-3">Session Controls</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => spinCpuSession()}
                  className="flex-1 py-2 rounded bg-primary-100 text-primary-800 hover:bg-primary-200 text-sm font-medium"
                >
                  Spin New CPU Session
                </button>
                <button
                  onClick={() => router.push("/deploy")}
                  className="flex-1 py-2 rounded bg-secondary-100 text-secondary-800 hover:bg-secondary-200 text-sm font-medium"
                >
                  Ad-hoc Deploy
                </button>
              </div>
            </div>
          </div>

          {/* Right column: Metrics + Model Marketplace */}
          <div className="space-y-4">
            <MetricsChart />

            <ModelMarketplace />
          </div>
        </div>
      </main>
    </div>
  );
};