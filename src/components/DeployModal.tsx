/**
 * DeployModal - Ad-hoc model deployment form for AAAO Swarm AI.
 *
 * Features:
 * - Model selection from registry or custom URL input
 * - Hardware type selection (CPU / GPU / TPU)
 * - Jailbroken/uncensored model acknowledgment checkbox
 * - One-click deployment via backend API
 * - Session status monitoring after deploy
 */

import React, { useState } from "react";
import { useSessionStore } from "../store/sessionStore";
import { modelsApi } from "../lib/api";

type HardwareType = "cpu" | "gpu" | "tpu";

function hardwareIcon(type: HardwareType): React.ReactNode {
  const icons: Record<HardwareType, React.ReactNode> = {
    cpu: (
      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-label="CPU">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    gpu: (
      <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-label="GPU">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    tpu: (
      <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-label="TPU">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  };
  return <span className="flex items-center">{icons[type]}</span>;
}

export const DeployModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [modelId, setModelId] = useState("");
  const [hardware, setHardware] = useState<HardwareType>("cpu");
  const [customModelUrl, setCustomModelUrl] = useState("");
  const [acknowledge, setAcknowledge] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { spinCpuSession } = useSessionStore();

  const handleClose = () => {
    setOpen(false);
    setModelId("");
    setHardware("cpu");
    setCustomModelUrl("");
    setAcknowledge(false);
    setError(null);
  };

  const handleDeploy = async () => {
    if (!modelId.trim()) {
      setError("Please enter a model ID or custom URL");
      return;
    }

    if (!acknowledge) {
      setError("Please acknowledge that you accept responsibility for the model you are deploying");
      return;
    }

    setDeploying(true);
    setError(null);

    try {
      const response = await modelsApi.deploy(modelId, hardware);

      // Show success and close modal
      setTimeout(() => {
        handleClose();
        // Refresh session list
        spinCpuSession();
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Deployment failed. Please try again.");
    } finally {
      setDeploying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {open && (
        <>
          <div className="bg-black/50 backdrop-blur-sm" onClick={handleClose} />
          <div className="bg-white rounded-lg p-6 max-w-md w-full border border-border shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-medium">Ad-hoc Model Deployment</h2>
              <button
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={(e) => { e.preventDefault(); handleDeploy(); }}>
              {/* Model Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Model / Custom URL</label>
                <div className="space-y-2">
                  <div>
                    <input
                      type="text"
                      value={modelId}
                      onChange={(e) => setModelId(e.target.value)}
                      placeholder="HF repo ID (e.g., meta-llama/Llama-3.1-8B)"
                      className="w-full px-3 py-2 rounded border border-border focus:ring-2 focus:ring-primary-500 focus:outline-none"
                      required
                    />
                    <small className="text-xs text-muted-foreground block mt-1">
                      Or paste a direct Hugging Face model URL
                    </small>
                  </div>

                  {/* Custom URL toggle */}
                  <div className="mt-3 p-3 rounded bg-tertiary-50 border border-tertiary-200">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!customModelUrl}
                        onChange={(e) => setCustomModelUrl(e.target.checked ? modelId : "")}
                        className="w-4 h-4 rounded focus:ring-primary"
                      />
                      <span className="ml-2 text-sm">Custom model URL</span>
                    </label>
                    {customModelUrl && (
                      <input
                        type="text"
                        value={customModelUrl}
                        onChange={(e) => setCustomModelUrl(e.target.value)}
                        placeholder="https://huggingface.co/.../resolve/..."
                        className="mt-1 w-full px-3 py-2 rounded border border-border focus:ring-2 focus:ring-primary-500 focus:outline-none"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Hardware Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Target Hardware</label>
                <div className="grid grid-cols-3 gap-2">
                  <label
                    className={`flex flex-col items-center py-2 rounded cursor-pointer ${
                      hardware === "cpu"
                        ? "bg-primary-100 text-primary-800 border border-primary-200"
                        : "text-gray-400 border-gray-300 hover:bg-gray-50"
                    }`}
                    onClick={() => setHardware("cpu")}
                  >
                    {hardwareIcon("cpu")}
                    <span className="mt-1 text-xs font-medium">CPU</span>
                  </label>
                  <label
                    className={`flex flex-col items-center py-2 rounded cursor-pointer ${
                      hardware === "gpu"
                        ? "bg-primary-100 text-primary-800 border border-primary-200"
                        : "text-gray-400 border-gray-300 hover:bg-gray-50"
                    }`}
                    onClick={() => setHardware("gpu")}
                  >
                    {hardwareIcon("gpu")}
                    <span className="mt-1 text-xs font-medium">GPU</span>
                  </label>
                  <label
                    className={`flex flex-col items-center py-2 rounded cursor-pointer ${
                      hardware === "tpu"
                        ? "bg-primary-100 text-primary-800 border border-primary-200"
                        : "text-gray-400 border-gray-300 hover:bg-gray-50"
                    }`}
                    onClick={() => setHardware("tpu")}
                  >
                    {hardwareIcon("tpu")}
                    <span className="mt-1 text-xs font-medium">TPU</span>
                  </label>
                </div>
              </div>

              {/* Acknowledgment checkbox */}
              <div className="mb-6">
                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={acknowledge}
                    onChange={(e) => setAcknowledge(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded focus:ring-2 focus:ring-primary"
                  />
                  <span className="text-sm text-gray-600 leading-relaxed">
                    I acknowledge that I am responsible for the model I deploy
                    and its outputs. Jailbroken/uncensored models are supported.
                    You assume full responsibility for their use and outputs.
                  </span>
                </div>
              </div>

              {/* Deploy button */}
              <div>
                <button
                  type="submit"
                  disabled={deploying}
                  className={`w-full py-3 rounded font-medium transition-colors ${
                    deploying
                      ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                      : "bg-primary-600 text-white hover:bg-primary-700"
                  }`}
                >
                  {deploying ? "Deploying..." : "Deploy Model"}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
};
