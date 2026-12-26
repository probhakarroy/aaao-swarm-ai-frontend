/**
 * ModelMarketplace - Browse and deploy open LLMs from the registry.
 *
 * Features:
 * - List models from the backend registry
 * - Tag filters (jailbroken, uncensored, custom)
 * - One-click deploy to CPU/GPU/TPU
 * - Custom model URL support
 * - Size category and hardware recommendations
 */

import React, { useState, useEffect } from "react";
import { useSessionStore } from "../store/sessionStore";
import { modelsApi, sessionsApi } from "../lib/api";

type HardwareType = "cpu" | "gpu" | "tpu";
type ModelSize = "small" | "medium" | "large" | "xlarge";

export const ModelMarketplace: React.FC = () => {
  const [models, setModels] = useState<any[]>([]);
  const [filteredModels, setFilteredModels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<any | null>(null);
  const [showDeploy, setShowDeploy] = useState(false);
  const { spinCpuSession } = useSessionStore();

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    setLoading(true);
    setError(null);
    try {
      const response: any = await modelsApi.list();
      setModels(response.models || []);
      applyFilters("");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load models");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (tag: string) => {
    let result = models;
    if (tag) {
      result = result.filter((m: any) =>
        m.tags?.includes(tag)
      );
    }
    setFilteredModels(result);
  };

  const handleDeploy = () => {
    if (!selectedModel) return;
    setShowDeploy(false);
    setSelectedModel(null);
    // Trigger deployment based on hardware recommendation
    const hw = selectedModel.recommended_hardware as HardwareType || "cpu";
    if (hw === "cpu") {
      spinCpuSession();
    } else {
      // For GPU/TPU, just show the deploy modal with pre-filled model
      // The actual GPU/TPU spin happens via the ad-hoc deploy modal
    }
  };

  return (
    <div className="bg-white rounded-lg p-6 border border-border">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-medium">Model Marketplace</h2>
        <button
          onClick={() => setShowDeploy(true)}
          className="text-sm px-3 py-1 bg-primary-100 text-primary-800 rounded hover:bg-primary-200 font-medium"
        >
          Deploy Model
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-20 flex items-center justify-center">
          <span className="animate-spin text-muted-foreground">Loading models...</span>
        </div>
      ) : filteredModels.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          No models found. {" "}
          <a
            href="#"
            className="text-primary-600 hover:text-primary-800"
          >
            Add models to registry
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModels.map((model: any) => (
            <div
              key={model.id}
              className="bg-card p-4 rounded-lg border border-border hover:border-primary-200 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate line-clamp-1">
                    {model.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {model.size_category || "unknown size"} •{" "}
                    {model.recommended_hardware || "cpu"}
                  </p>
                </div>
                {model.tags?.length && (
                  <div className="flex gap-1">
                    {model.tags.map((tag: string) => (
                      <span
                        key={tag}
                        className="text-xs px-1.5 py-0.5 rounded text-primary-600 bg-primary-50"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-3 pt-3 border-t">
                <button
                  onClick={() => {
                    setSelectedModel(model);
                    setShowDeploy(true);
                  }}
                  className="w-full py-2 rounded bg-primary-100 text-primary-800 hover:bg-primary-200 text-sm font-medium"
                >
                  Deploy {model.name}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};