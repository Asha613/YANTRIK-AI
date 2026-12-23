import React from 'react';
import {
  Cloud,
  Database,
  LogIn,
  LogOut,
  MousePointer2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader } from '../ui/MotionPrimitives';

export const SettingsModule: React.FC<{
  cursorEnabled: boolean;
  onToggleCursor: (next: boolean) => void;
}> = ({ cursorEnabled, onToggleCursor }) => {
  const {
    user,
    isCloudMode,
    geminiConfigured,
    projects,
    signInWithGoogle,
    signOutUser,
    loadSampleDataToCloud,
    resetDemoData,
  } = useWorkspace();

  return (
    <div className="space-y-6 max-w-4xl">
      <ModuleHeader
        title="Platform Settings"
        description="Manage visual interaction preferences, cloud synchronization, and workspace demo data. Server AI keys are managed securely outside the browser."
      />

      {/* Interaction & Theme */}
      <div className="glow-surface rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <MousePointer2 className="w-5 h-5 text-[#21D4FD]" />
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              YANTRIK Liquid Energy Cursor
            </h2>
            <p className="text-xs text-[#94A9BF] mt-0.5">
              Desktop-only spring-lagged energy cursor with 3D reticle and image inspection framing. Automatically disabled on touch devices and when reduced motion is enabled.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
          <span className="text-sm text-slate-200">
            Custom Cursor Effect: <strong className="text-[#8CEBFF]">{cursorEnabled ? 'Enabled' : 'Disabled'}</strong>
          </span>
          <button
            type="button"
            onClick={() => onToggleCursor(!cursorEnabled)}
            className={`relative w-14 h-7 rounded-full transition-colors border ${
              cursorEnabled
                ? 'bg-[#087BFF]/80 border-[#21D4FD]'
                : 'bg-slate-800 border-slate-700'
            }`}
            aria-label="Toggle custom Liquid Energy cursor"
          >
            <span
              className={`absolute top-0.5 w-5.5 h-5.5 rounded-full bg-white transition-transform ${
                cursorEnabled ? 'translate-x-7.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Cloud Sync & Account */}
      <div className="glow-surface rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Cloud className="w-5 h-5 text-[#21D4FD]" />
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Cloud Synchronization & Account
            </h2>
            <p className="text-xs text-[#94A9BF] mt-0.5">
              Sign in with Google to save your projects, inspections, tasks, BOQ estimates, and site logs to your private cloud workspace.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800/80">
          <div className="text-sm text-slate-300">
            <p className="font-medium text-white">
              {isCloudMode ? `Signed in as ${user?.displayName || user?.email}` : 'Local Demo Workspace (Browser Storage)'}
            </p>
            <p className="text-xs text-[#94A9BF] mt-0.5">
              {projects.length} project record(s) currently loaded.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {isCloudMode ? (
              <>
                {projects.length === 0 && (
                  <button
                    type="button"
                    onClick={loadSampleDataToCloud}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087BFF]/20 border border-[#21D4FD]/50 hover:bg-[#087BFF]/30 text-[#8CEBFF] text-xs font-semibold transition-colors"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Load Sample Projects</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-600 text-xs text-slate-200 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-600 text-xs text-slate-200 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo Data</span>
                </button>
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#087BFF] to-[#21D4FD] text-[#050A14] text-xs font-semibold hover:brightness-110 transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In with Google</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Server AI Connection (read-only status — no API key inputs) */}
      <div className="glow-surface rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[#21D4FD]" />
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Server AI Connection
            </h2>
            <p className="text-xs text-[#94A9BF] mt-0.5">
              All multimodal vision, crack screening, scheduling, and Copilot requests are routed securely through the backend server.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-sm">
          <span className="text-slate-300">Gemini Backend Status</span>
          <span
            className={`font-mono text-xs font-semibold ${
              geminiConfigured === null
                ? 'text-slate-400'
                : geminiConfigured
                ? 'text-[#39D98A]'
                : 'text-[#FFB547]'
            }`}
          >
            {geminiConfigured === null
              ? 'CHECKING…'
              : geminiConfigured
              ? 'CONNECTED'
              : 'NOT CONFIGURED'}
          </span>
        </div>
        {geminiConfigured === false && (
          <p className="text-xs text-[#FFB547] leading-relaxed">
            Configure the server environment secret in your AI Studio Secrets panel to enable live Gemini responses. Clearly labeled Demo Mode inspections remain available anytime.
          </p>
        )}
      </div>

      {/* Data Transparency */}
      <div className="glow-surface rounded-xl p-6 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#39D98A]" />
          <h2 className="font-display text-base font-semibold text-white">Engineering Honesty Standards</h2>
        </div>
        <ul className="text-xs text-[#94A9BF] space-y-1.5 list-disc pl-5 leading-relaxed">
          <li>No fabricated confidence percentages, bounding boxes, or exact crack mm/depth measurements from photos.</li>
          <li>Visual AI assessments never certify structural safety or replace licensed engineering inspections.</li>
          <li>Sample portfolio projects, customer review templates, and demo workspace projects are clearly labeled as demo data.</li>
          <li>Weather Intelligence pulls live forecasts from the public Open-Meteo API with no API key required.</li>
        </ul>
      </div>
    </div>
  );
};
