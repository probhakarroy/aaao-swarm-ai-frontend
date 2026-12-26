/**
 * MetricsChart - Inference metrics panel for AAAO Swarm AI dashboard.
 *
 * Displays real-time and historical metrics for vLLM inference sessions:
 * - Average latency (ms)
 * - Tokens per second throughput
 * - Error rate
 * - Session request counts
 */

import React, { useEffect, useState } from "react";
import { useSessionStore } from "../store/sessionStore";

type MetricType = "latency" | "throughput" | "error_rate" | "requests";

export const MetricsChart: React.FC = () => {
  const { sessions } = useSessionStore();
  const [metrics, setMetrics] = useState<{
    latency: number;
    throughput: number;
    errorRate: number;
    requests: number;
  }>({
    latency: 0,
    throughput: 0,
    errorRate: 0,
    requests: 0,
  });

  useEffect(() => {
    // Calculate aggregate metrics from all sessions
    if (sessions.length === 0) {
      setMetrics({
        latency: 0,
        throughput: 0,
        errorRate: 0,
        requests: 0,
      });
      return;
    }

    const totalRequests = sessions.reduce(
      (sum, s) => sum + (s.requestCount || 0),
      0
    );
    const avgLatency =
      sessions.reduce((sum, s) => sum + (s.latency_ms || 0), 0) /
        sessions.length || 0;
    const avgThroughput =
      sessions.reduce((sum, s) => sum + (s.tokens_per_sec || 0), 0) /
        sessions.length ||
      0;
    const totalErrors = sessions.reduce(
      (sum, s) => sum + (s.error_count || 0),
      0
    );
    const errorRate =
      totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0;

    setMetrics({
      latency: Math.round(avgLatency),
      throughput: Math.round(avgThroughput * 10) / 10,
      errorRate: Math.round(errorRate),
      requests: totalRequests,
    });
  }, [sessions]);

  return (
    <div className="bg-white rounded-lg p-6 border border-border">
      <h2 className="font-medium mb-4">Inference Metrics</h2>

      <div className="grid grid-cols-2 gap-4">
        {/* Latency */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">Avg Latency</p>
          <div className="h-4 w-full rounded bg-muted border border-border">
            <div
              className={`h-full rounded-tlg bg-primary-600 transition-width`}
              style={{ width: `${metrics.latency > 0 ? Math.min(metrics.latency, 100) : 0}%` }}
            ></div>
          </div>
          <p className="text-xs font-medium mt-1">
            {metrics.latency > 0 ? `${metrics.latency}ms avg` : "N/A"}
          </p>
        </div>

        {/* Throughput */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">Tokens/sec</p>
          <div className="h-4 w-full rounded bg-muted border border-border">
            <div
              className={`h-full rounded-tlg bg-green-600 transition-width`}
              style={{ width: `${Math.min(metrics.throughput, 100)}%` }}
            ></div>
          </div>
          <p className="text-xs font-medium mt-1">
            {metrics.throughput > 0 ? `${metrics.throughput} t/s` : "N/A"}
          </p>
        </div>

        {/* Error Rate */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">Error Rate</p>
          <div className="h-4 w-full rounded bg-muted border border-border">
            <div
              className={`h-full rounded-tlg bg-red-600 transition-width`}
              style={{ width: `${metrics.errorRate}%` }}
            ></div>
          </div>
          <p className="text-xs font-medium mt-1">
            {metrics.errorRate > 0 ? `${metrics.errorRate}%` : "0%"}
          </p>
        </div>

        {/* Requests */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">Total Requests</p>
          <div className="h-4 w-full rounded bg-muted border border-border">
            <div
              className={`h-full rounded-tlg bg-primary-600 transition-width`}
              style={{ width: `${Math.min(metrics.requests, 100)}%` }}
            ></div>
          </div>
          <p className="text-xs font-medium mt-1">
            {metrics.requests} total
          </p>
        </div>
      </div>
    </div>
  );
};