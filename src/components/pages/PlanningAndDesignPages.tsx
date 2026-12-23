import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArchitectureViewMode,
  BalconyStyle,
  BuildingModelId,
  CustomPlanStage,
  IndexPageId,
  InteriorRoomId,
  RoofStyle,
  UserProjectConfig,
} from '../../types/yantrik';
import {
  PROJECT_BUILDING_CATALOG,
  StructuralComponentFilter,
  getBuildingSpec,
} from '../../lib/neonArchitectureEngine';
import {
  INTERIOR_ROOM_COSTS,
  STYLE_COST_MULTIPLIER,
  recalculateStageDates,
} from '../../lib/projectPlanEngine';
import {
  INTERIOR_STYLES_LIST,
  PAINT_FINISHES,
  PALETTE_SWATCHES,
  ROOM_SPACES,
  calculateDetailedInteriorCost,
  getInteriorStyleSpec,
  getRoomSpace,
  getVariantSpec,
  normalizeInteriorStyle,
} from '../../lib/interiorCatalog';
import { formatCompactINR } from '../../lib/calculations';
import { CameraPreset, NeonArchitectureViewer } from '../NeonArchitectureViewer';
import { WallPaintFinish } from '../../types/yantrik';

const EXTERIOR_SWATCHES = ['#1e60a8', '#0ea5e9', '#334155', '#e2e8f0', '#b45309', '#0f766e'];
const FLOOR_SWATCHES = ['#cbd5e1', '#94a3b8', '#0f233d', '#a68b6a', '#64748b', '#e5e7eb', '#d6cbb9'];

export const PlanningPage: React.FC<{
  config: UserProjectConfig;
  stages: CustomPlanStage[];
  onStagesChange: (next: CustomPlanStage[]) => void;
  onRegenerate: () => void;
  onNavigate: (page: IndexPageId) => void;
}> = ({ config, stages, onStagesChange, onRegenerate, onNavigate }) => {
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const totalDays = stages.reduce((sum, s) => sum + s.durationDays, 0);
  const finalEnd = stages[stages.length - 1]?.endDate || config.startDate;

  const updateStage = (idx: number, patch: Partial<CustomPlanStage>) => {
    const next = stages.map((st, i) => (i === idx ? { ...st, ...patch } : st));
    onStagesChange(patch.durationDays !== undefined ? recalculateStageDates(next, config.startDate) : next);
  };

  const runScheduleCheck = async () => {
    setLoadingAi(true);
    setAiAdvice(null);
    try {
      const stageSummary = stages.map((s) => `${s.name}: ${s.durationDays}d (${s.dependency})`).join('; ');
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Review my ${config.floors}-floor ${config.builtUpAreaSqft} sq ft construction plan (${totalDays} days total, ending ${finalEnd}): ${stageSummary}. Highlight potential bottlenecks, curing warnings, and 3 ways to keep the project on time.`,
        }),
      });
      const data = await res.json();
      setAiAdvice(res.ok ? data.reply : data.error || 'AI Schedule Check unavailable.');
    } catch {
      setAiAdvice('Network error reaching AI server.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 04 · Execution Sequence</p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            AI Construction Planning
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
            Personalized 14-stage construction workflow tailored to {config.builtUpAreaSqft.toLocaleString('en-IN')} sq ft, {config.floors} floor(s), and {config.materials.brickType}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRegenerate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#36567D] hover:border-[#087BFF] hover:text-[#087BFF]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync With Requirements</span>
          </button>
          <button
            type="button"
            onClick={runScheduleCheck}
            disabled={loadingAi}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#635BFF] to-[#087BFF] text-white font-display font-bold text-xs shadow-sm disabled:opacity-60"
          >
            {loadingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>AI Schedule Check</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="lightning-card rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-[#55749B]">Total Stages</p>
          <p className="font-hero text-2xl font-bold text-[#0B2545] mt-1">{stages.length}</p>
        </div>
        <div className="lightning-card rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-[#55749B]">Total Duration</p>
          <p className="font-hero text-2xl font-bold text-[#087BFF] mt-1">{totalDays} days</p>
        </div>
        <div className="lightning-card rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-[#55749B]">Start Date</p>
          <p className="font-mono text-base font-bold text-[#0B2545] mt-1.5">{config.startDate}</p>
        </div>
        <div className="lightning-card rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-[#55749B]">Projected Handover</p>
          <p className="font-mono text-base font-bold text-emerald-700 mt-1.5">{finalEnd}</p>
        </div>
      </div>

      {aiAdvice && (
        <div className="lightning-card rounded-2xl p-5 border-indigo-300 bg-indigo-50/70">
          <h3 className="font-display text-sm font-bold text-[#4942D4] mb-2">AI Schedule Risk Review</h3>
          <div className="yantrik-md text-xs sm:text-sm max-h-64 overflow-y-auto">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiAdvice}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Stage Sequence Table */}
      <div className="lightning-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sky-100/80 text-[#0B2545] font-mono uppercase text-[10px] border-b border-sky-200">
              <tr>
                <th className="py-3 px-3">#</th>
                <th className="py-3 px-3">Construction Stage</th>
                <th className="py-3 px-3">Dependency</th>
                <th className="py-3 px-3">Materials &amp; Crew</th>
                <th className="py-3 px-3">Days</th>
                <th className="py-3 px-3">Dates</th>
                <th className="py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {stages.map((st, idx) => (
                <tr key={st.id} className="hover:bg-sky-50/70 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-[#087BFF]">{String(idx + 1).padStart(2, '0')}</td>
                  <td className="py-3 px-3 font-display font-semibold text-[#0B2545]">{st.name}</td>
                  <td className="py-3 px-3 text-[#36567D]">{st.dependency}</td>
                  <td className="py-3 px-3 text-[#36567D]">
                    <p>{st.materials}</p>
                    <p className="text-[10px] font-mono text-[#55749B] mt-0.5">{st.labour}</p>
                  </td>
                  <td className="py-3 px-3">
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={st.durationDays}
                      onChange={(e) => updateStage(idx, { durationDays: Math.max(1, Number(e.target.value)) })}
                      className="w-16 px-2 py-1 rounded-lg bg-white border border-sky-200 font-mono text-[#0B2545]"
                    />
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-[#36567D] whitespace-nowrap">
                    {st.startDate} → {st.endDate}
                  </td>
                  <td className="py-3 px-3">
                    <select
                      value={st.status}
                      onChange={(e) => updateStage(idx, { status: e.target.value as CustomPlanStage['status'] })}
                      className="px-2 py-1 rounded-lg bg-white border border-sky-200 text-[11px] text-[#0B2545]"
                    >
                      <option>Not Started</option>
                      <option>In Progress</option>
                      <option>Delayed</option>
                      <option>Completed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Step Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-sky-200">
        <button
          type="button"
          onClick={() => onNavigate('requirements')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#36567D] hover:text-[#0B2545]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous: Requirements</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('design-3d')}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm"
        >
          <span>Next: 3D Building Design</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const BuildingDesign3DPage: React.FC<{
  config: UserProjectConfig;
  onChange: (next: UserProjectConfig) => void;
  onNavigate: (page: IndexPageId) => void;
}> = ({ config, onChange, onNavigate }) => {
  const [viewMode, setViewMode] = useState<ArchitectureViewMode>('neon');
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [component, setComponent] = useState<StructuralComponentFilter>('all');
  const [exploded, setExploded] = useState(0);
  const [preset, setPreset] = useState<CameraPreset>('iso');
  const [assemblyKey, setAssemblyKey] = useState(0);
  const [floorCount, setFloorCount] = useState(config.floors);
  const spec = getBuildingSpec(config.modelId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 05 · Neon Architecture Engine</p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            3D Building Design Studio
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
            Inspect distinct architectural geometry with 4 lighting modes, floor isolation, exploded structure view, and exterior finish controls.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAssemblyKey((k) => k + 1)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#087BFF]/40 text-[#087BFF] font-display font-bold text-xs hover:bg-sky-50 shrink-0"
        >
          <Zap className="w-4 h-4" />
          <span>Replay Lightning Assembly</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* 3D Projector */}
        <div className="xl:col-span-8 space-y-3">
          <div className="blueprint-frame rounded-2xl overflow-hidden bg-[#08214A] h-[420px] sm:h-[520px] relative">
            <NeonArchitectureViewer
              modelId={config.modelId}
              floors={config.floors}
              exteriorColor={config.exteriorColor}
              roofStyle={config.roofStyle}
              balconyStyle={config.balconyStyle}
              viewMode={viewMode}
              selectedFloor={selectedFloor}
              highlightComponent={component}
              explodedAmount={exploded}
              cameraPreset={preset}
              assemblyKey={assemblyKey}
              onFloorCountChange={setFloorCount}
              allowFullscreen
              autoRotate
            />
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              {(['neon', 'realistic', 'blueprint', 'hybrid'] as ArchitectureViewMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewMode(m)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-mono uppercase transition-colors ${
                    viewMode === m
                      ? 'bg-[#21D4FD] text-[#0B2545] font-bold'
                      : 'bg-[#08193A]/85 text-[#CDEAFF] border border-[#21D4FD]/30 hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div
              className="pointer-events-none absolute bottom-3 left-3 right-3 px-3.5 py-2 rounded-xl flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#8CEBFF] border border-[#21D4FD]/30"
              style={{ backgroundColor: 'rgba(8, 25, 58, 0.88)' }}
            >
              <span>{spec.name} · {spec.architecturalSignature}</span>
              <span>Drag to orbit · Scroll to zoom</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-[#36567D] uppercase mr-1">Camera:</span>
            {(['iso', 'front', 'side', 'top'] as CameraPreset[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPreset(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase border ${
                  preset === c
                    ? 'bg-[#087BFF] text-white border-[#087BFF]'
                    : 'bg-white text-[#36567D] border-sky-200 hover:border-[#087BFF]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Controls Panel */}
        <div className="xl:col-span-4 lightning-card rounded-2xl p-5 space-y-4">
          <div>
            <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Switch Building Model</label>
            <select
              value={config.modelId}
              onChange={(e) => {
                const nextId = e.target.value as BuildingModelId;
                const sp = getBuildingSpec(nextId);
                onChange({ ...config, modelId: nextId, floors: sp.defaultFloors, roofStyle: sp.defaultRoof, balconyStyle: sp.defaultBalcony });
                setSelectedFloor(null);
              }}
              className="w-full px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#0B2545]"
            >
              {PROJECT_BUILDING_CATALOG.map((b) => (
                <option key={b.id} value={b.id}>{b.name} ({b.architecturalSignature})</option>
              ))}
              <option value="office">Corporate HQ (Stepped Setback)</option>
              <option value="warehouse">Industrial Warehouse (Portal Frame)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-[10px] font-mono uppercase text-[#36567D] mb-1">
              <span>Exploded View</span>
              <span className="text-[#087BFF] font-bold">{Math.round(exploded * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={exploded}
              onChange={(e) => setExploded(Number(e.target.value))}
              className="w-full accent-[#087BFF]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1.5">Floor Isolation</label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedFloor(null)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border ${
                  selectedFloor === null ? 'bg-[#087BFF] text-white border-[#087BFF]' : 'bg-white border-sky-200 text-[#36567D]'
                }`}
              >
                All
              </button>
              {Array.from({ length: Math.max(1, floorCount) }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedFloor(i)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border ${
                    selectedFloor === i ? 'bg-[#087BFF] text-white border-[#087BFF]' : 'bg-white border-sky-200 text-[#36567D]'
                  }`}
                >
                  F{i + 1}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1.5">Highlight Structure</label>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'column', 'beam', 'slab', 'facade', 'roof'] as StructuralComponentFilter[]).map((part) => (
                <button
                  key={part}
                  type="button"
                  onClick={() => setComponent(part)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono capitalize border ${
                    component === part ? 'bg-[#087BFF] text-white border-[#087BFF]' : 'bg-white border-sky-200 text-[#36567D]'
                  }`}
                >
                  {part}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Roof Style</label>
              <select
                value={config.roofStyle}
                onChange={(e) => onChange({ ...config, roofStyle: e.target.value as RoofStyle })}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]"
              >
                <option value="flat">Flat Parapet</option>
                <option value="sloped">Mono-Pitch Sloped</option>
                <option value="gable">Gable Roof</option>
                <option value="pergola">Steel Pergola</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Balcony</label>
              <select
                value={config.balconyStyle}
                onChange={(e) => onChange({ ...config, balconyStyle: e.target.value as BalconyStyle })}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]"
              >
                <option value="glass">Glass Rail</option>
                <option value="cantilever">Cantilever Deck</option>
                <option value="wrap">Wrap-Around</option>
                <option value="none">None</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1.5">Exterior Finish Tone</label>
            <div className="flex items-center gap-2">
              {EXTERIOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onChange({ ...config, exteriorColor: hex })}
                  style={{ backgroundColor: hex }}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    config.exteriorColor === hex ? 'border-[#087BFF] scale-110 ring-2 ring-[#21D4FD]/60' : 'border-white shadow-sm'
                  }`}
                  aria-label={`Select exterior color ${hex}`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedFloor(null);
              setComponent('all');
              setExploded(0);
              setPreset('iso');
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#36567D] hover:text-[#087BFF]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset 3D View</span>
          </button>
        </div>
      </div>

      {/* Step Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-sky-200">
        <button
          type="button"
          onClick={() => onNavigate('planning')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#36567D] hover:text-[#0B2545]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous: AI Planning</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('interior')}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm"
        >
          <span>Next: Interior Design</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const InteriorDesignPage: React.FC<{
  config: UserProjectConfig;
  onChange: (next: UserProjectConfig) => void;
  onNavigate: (page: IndexPageId) => void;
}> = ({ config, onChange, onNavigate }) => {
  const [viewMode, setViewMode] = useState<ArchitectureViewMode>('realistic');
  const [activeWallTab, setActiveWallTab] = useState<'back' | 'left' | 'right' | 'ceiling' | 'exterior'>('back');
  const [areaScale, setAreaScale] = useState(1);
  const [rateOverrides, setRateOverrides] = useState<Record<string, number>>({});
  const [updatingModel, setUpdatingModel] = useState(false);

  const intr = config.interior;
  const activeStyleId = normalizeInteriorStyle(intr.style);
  const activeStyleSpec = getInteriorStyleSpec(activeStyleId);
  const activeSpace = getRoomSpace(intr.activeRoom);
  const activeVariant = getVariantSpec(intr.activeRoom, intr.activeVariant);

  const detailed = calculateDetailedInteriorCost(
    { ...intr, style: activeStyleId },
    rateOverrides,
    areaScale
  );

  const styleMult = STYLE_COST_MULTIPLIER[activeStyleId] || activeStyleSpec.multiplier || 1.0;
  const layoutMult = intr.furnitureLayout === 'Spacious' ? 1.15 : intr.furnitureLayout === 'Compact' ? 0.85 : 1.0;

  const triggerModelFlash = () => {
    setUpdatingModel(true);
    window.setTimeout(() => setUpdatingModel(false), 320);
  };

  const updateIntr = (patch: Partial<UserProjectConfig['interior']>, flash = false) => {
    if (flash) triggerModelFlash();
    onChange({ ...config, interior: { ...intr, ...patch } });
  };

  const selectStyle = (styleId: UserProjectConfig['interior']['style']) => {
    const spec = getInteriorStyleSpec(styleId);
    updateIntr(
      {
        style: spec.id,
        backWallColor: spec.preset.backWallColor,
        leftWallColor: spec.preset.leftWallColor,
        rightWallColor: spec.preset.rightWallColor,
        wallColor: spec.preset.backWallColor,
        floorColor: spec.preset.floorColor,
        ceilingColor: spec.preset.ceilingColor,
        floorMaterial: spec.preset.floorMaterial,
        ceilingDesign: spec.preset.ceilingDesign,
        lightingFixture: spec.preset.lightingFixture,
        lightingMood: spec.preset.lightingMood,
        paintFinish: spec.preset.paintFinish,
        curtainsEnabled: spec.preset.curtainsEnabled,
        curtainColor: spec.preset.curtainColor,
        decorEnabled: spec.preset.decorEnabled,
      },
      true
    );
  };

  const selectRoom = (id: InteriorRoomId) => {
    const sp = getRoomSpace(id);
    const v = sp.variants[0];
    // Preserve the active style's curated palette & materials so switching rooms stays visually cohesive!
    updateIntr(
      {
        activeRoom: id,
        activeVariant: v.id,
        backWallColor: activeStyleSpec.preset.backWallColor,
        leftWallColor: activeStyleSpec.preset.leftWallColor,
        rightWallColor: activeStyleSpec.preset.rightWallColor,
        wallColor: activeStyleSpec.preset.backWallColor,
        floorColor: activeStyleSpec.preset.floorColor,
        ceilingColor: activeStyleSpec.preset.ceilingColor,
      },
      true
    );
  };

  const selectVariant = (variantId: string) => {
    const v = getVariantSpec(intr.activeRoom, variantId);
    updateIntr({ activeVariant: v.id }, true);
  };

  const toggleRoom = (id: InteriorRoomId) => {
    const exists = intr.selectedRooms.includes(id);
    const selectedRooms = exists ? intr.selectedRooms.filter((x) => x !== id) : [...intr.selectedRooms, id];
    updateIntr({ selectedRooms });
  };

  const currentWallValue =
    activeWallTab === 'back'
      ? intr.backWallColor || intr.wallColor
      : activeWallTab === 'left'
      ? intr.leftWallColor || intr.wallColor
      : activeWallTab === 'right'
      ? intr.rightWallColor || intr.wallColor
      : activeWallTab === 'ceiling'
      ? intr.ceilingColor || '#f8fafc'
      : config.exteriorColor;

  const applyWallColor = (hex: string) => {
    if (activeWallTab === 'exterior') {
      onChange({ ...config, exteriorColor: hex });
    } else if (activeWallTab === 'back') {
      updateIntr({ backWallColor: hex, wallColor: hex });
    } else if (activeWallTab === 'left') {
      updateIntr({ leftWallColor: hex });
    } else if (activeWallTab === 'right') {
      updateIntr({ rightWallColor: hex });
    } else {
      updateIntr({ ceilingColor: hex });
    }
  };

  const setRate = (key: string, val: string) => {
    const n = Number(val);
    setRateOverrides((prev) => {
      if (!val || Number.isNaN(n) || n < 0) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: n };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 06 · 3D Room &amp; Paint Studio</p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            Interior Design Studio
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
            Pick one of 5 distinct interior design styles to instantly transform the 3D furniture, materials, lighting, and INR budget estimate for every room.
          </p>
        </div>
        <div className="lightning-card rounded-xl px-4 py-2.5 text-right shrink-0">
          <p className="text-[10px] font-mono uppercase text-[#55749B]">
            {activeStyleId} · Selected Rooms (DEMO)
          </p>
          <p className="font-hero text-xl font-bold text-[#087BFF]">{formatCompactINR(detailed.selectedRoomsTotal)}</p>
        </div>
      </div>

      {/* 6 Core Rooms Prominently + 4 Extra Spaces */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {ROOM_SPACES.slice(0, 6).map((r) => {
            const isCurrent = intr.activeRoom === r.id;
            const isIncluded = intr.selectedRooms.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRoom(r.id)}
                className={`rounded-xl p-2.5 text-left border transition-all ${
                  isCurrent
                    ? 'bg-[#087BFF] text-white border-[#087BFF] shadow-sm'
                    : 'lightning-card text-[#0B2545]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-xs font-bold truncate">{r.label}</span>
                  {isIncluded && (
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${isCurrent ? 'bg-white/25 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                      IN
                    </span>
                  )}
                </div>
                <p className={`text-[10px] font-mono mt-0.5 ${isCurrent ? 'text-sky-100' : 'text-[#55749B]'}`}>
                  {formatCompactINR((INTERIOR_ROOM_COSTS[r.id] || 150000) * styleMult * layoutMult)}
                </p>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono uppercase text-[#55749B] mr-1">More Spaces:</span>
          {ROOM_SPACES.slice(6).map((r) => {
            const isCurrent = intr.activeRoom === r.id;
            const isIncluded = intr.selectedRooms.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRoom(r.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  isCurrent
                    ? 'bg-[#087BFF] text-white border-[#087BFF]'
                    : 'bg-white text-[#36567D] border-sky-200 hover:border-[#087BFF]'
                }`}
              >
                {r.label} {isIncluded ? '· IN' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Design Variants for Active Room */}
      <div className="lightning-card rounded-2xl p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-mono uppercase text-[#087BFF] font-bold">{activeSpace.label} Design Variations</p>
            <p className="text-xs text-[#36567D]">{activeVariant.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => toggleRoom(intr.activeRoom)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 border ${
              intr.selectedRooms.includes(intr.activeRoom)
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-sky-50 border-sky-300 text-[#087BFF]'
            }`}
          >
            {intr.selectedRooms.includes(intr.activeRoom) ? 'Included in Estimate' : '+ Include Room in Estimate'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeSpace.variants.map((v) => {
            const active = activeVariant.id === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => selectVariant(v.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white border-[#087BFF] shadow-sm'
                    : 'bg-white text-[#2C4B72] border-sky-200 hover:border-[#087BFF]'
                }`}
              >
                {v.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Studio + Customization Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 space-y-3">
          <div className="blueprint-frame rounded-2xl overflow-hidden bg-[#08214A] h-[420px] sm:h-[500px] relative">
            <NeonArchitectureViewer
              kind="interior"
              roomId={intr.activeRoom}
              variantId={activeVariant.id}
              interiorStyle={activeStyleId}
              wallColor={intr.wallColor}
              backWallColor={intr.backWallColor || activeStyleSpec.preset.backWallColor}
              leftWallColor={intr.leftWallColor || activeStyleSpec.preset.leftWallColor}
              rightWallColor={intr.rightWallColor || activeStyleSpec.preset.rightWallColor}
              ceilingColor={intr.ceilingColor || activeStyleSpec.preset.ceilingColor}
              paintFinish={intr.paintFinish || activeStyleSpec.preset.paintFinish}
              floorColor={intr.floorColor}
              floorMaterial={intr.floorMaterial || activeStyleSpec.preset.floorMaterial}
              lightingMood={intr.lightingMood}
              lightingFixture={intr.lightingFixture || activeStyleSpec.preset.lightingFixture}
              ceilingDesign={intr.ceilingDesign || activeStyleSpec.preset.ceilingDesign}
              curtainsEnabled={intr.curtainsEnabled ?? activeStyleSpec.preset.curtainsEnabled}
              curtainColor={intr.curtainColor || activeStyleSpec.preset.curtainColor}
              decorEnabled={intr.decorEnabled !== false}
              furnitureLayout={intr.furnitureLayout}
              viewMode={viewMode}
              allowFullscreen
              autoRotate
            />
            <div className="absolute top-3 left-3 flex gap-1.5">
              {(['realistic', 'neon'] as ArchitectureViewMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewMode(m)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-mono uppercase ${
                    viewMode === m ? 'bg-[#21D4FD] text-[#0B2545] font-bold' : 'bg-[#08193A]/85 text-[#CDEAFF] border border-[#21D4FD]/30'
                  }`}
                >
                  {m === 'neon' ? 'Neon Wireframe' : 'Realistic 3D'}
                </button>
              ))}
            </div>
            {updatingModel && (
              <div
                className="pointer-events-none absolute top-3 right-14 px-3 py-1.5 rounded-lg border border-[#21D4FD]/70 text-[11px] font-mono text-[#8CEBFF]"
                style={{ backgroundColor: 'rgba(5, 10, 20, 0.9)' }}
              >
                Updating 3D model…
              </div>
            )}
            <div
              className="pointer-events-none absolute bottom-3 left-3 right-3 px-3.5 py-2 rounded-xl flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#8CEBFF] border border-[#21D4FD]/30"
              style={{ backgroundColor: 'rgba(8, 25, 58, 0.88)' }}
            >
              <span>{activeStyleId} · {activeSpace.label} ({activeVariant.name})</span>
              <span>Room Est: {formatCompactINR(detailed.roomTotal)}</span>
            </div>
          </div>

          {/* Room-Wise Summary Strip */}
          <div className="lightning-card rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display font-bold text-[#0B2545]">Room-Wise Cost Summary</span>
              <span className="font-mono text-[10px] text-[#55749B]">{detailed.roomBreakdown.length} included room(s)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {detailed.roomBreakdown.map((rb) => (
                <button
                  key={rb.roomId}
                  type="button"
                  onClick={() => selectRoom(rb.roomId)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-mono ${
                    rb.roomId === intr.activeRoom
                      ? 'bg-[#087BFF]/10 border-[#087BFF] text-[#087BFF] font-bold'
                      : 'bg-white border-sky-200 text-[#2C4B72]'
                  }`}
                >
                  {rb.label}: {formatCompactINR(rb.total)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Controls Panel */}
        <div className="xl:col-span-5 lightning-card rounded-2xl p-5 space-y-4 max-h-[640px] overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[10px] font-mono uppercase font-bold text-[#0B2545]">
                5 Interior Design Styles (Live 3D)
              </label>
              <span className="text-[10px] font-mono text-[#087BFF] font-semibold">
                {activeStyleId} ({activeStyleSpec.multiplier.toFixed(2)}×)
              </span>
            </div>
            <div className="space-y-1.5">
              {INTERIOR_STYLES_LIST.map((st) => {
                const isSelected = activeStyleId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => selectStyle(st.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-[#087BFF]/10 border-[#087BFF] ring-1 ring-[#087BFF]/35'
                        : 'bg-white border-sky-200 hover:border-[#087BFF]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold ${isSelected ? 'text-[#087BFF]' : 'text-[#0B2545]'}`}>
                        {st.id}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="flex items-center gap-0.5">
                          {st.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="w-3 h-3 rounded-full border border-slate-300"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-[#2C4B72]">
                          {st.multiplier.toFixed(2)}×
                        </span>
                      </div>
                    </div>
                    <p className="text-[10px] text-[#4C6B91] mt-1 leading-snug">{st.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Per-Wall Paint & Exterior Color Customizer */}
          <div className="rounded-xl bg-sky-50/80 border border-sky-200 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono uppercase font-bold text-[#0B2545]">Wall &amp; Exterior Painting</label>
              <label className="inline-flex items-center gap-1.5 text-[10px] font-mono text-[#087BFF] cursor-pointer">
                <span>Custom Hex</span>
                <input
                  type="color"
                  value={currentWallValue}
                  onChange={(e) => applyWallColor(e.target.value)}
                  className="w-6 h-6 rounded border border-sky-300 cursor-pointer bg-transparent"
                  aria-label="Custom wall paint color picker"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1">
              {([
                ['back', 'Back Wall'],
                ['left', 'Left Wall'],
                ['right', 'Right Accent'],
                ['ceiling', 'Ceiling'],
                ['exterior', 'Exterior'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveWallTab(key)}
                  className={`px-2 py-1 rounded-md text-[10px] font-mono border ${
                    activeWallTab === key ? 'bg-[#087BFF] text-white border-[#087BFF]' : 'bg-white text-[#36567D] border-sky-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(activeWallTab === 'exterior' ? EXTERIOR_SWATCHES : PALETTE_SWATCHES).map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => applyWallColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    currentWallValue.toLowerCase() === hex.toLowerCase()
                      ? 'border-[#087BFF] scale-110 ring-2 ring-[#21D4FD]/70'
                      : 'border-white shadow-sm'
                  }`}
                  aria-label={`Apply color ${hex}`}
                />
              ))}
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Wall Paint Finish / Texture</label>
              <select
                value={intr.paintFinish || 'Matte Paint'}
                onChange={(e) => updateIntr({ paintFinish: e.target.value as WallPaintFinish })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-xs text-[#0B2545]"
              >
                {PAINT_FINISHES.map((pf) => (
                  <option key={pf.id} value={pf.id}>
                    {pf.id} {pf.addPerSqft > 0 ? `(+₹${pf.addPerSqft}/sf)` : '(Base)'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Finishes, Ceiling, Lighting, Flooring */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Flooring Material</label>
              <select
                value={intr.floorMaterial || 'Floor Tiles'}
                onChange={(e) => updateIntr({ floorMaterial: e.target.value as UserProjectConfig['interior']['floorMaterial'] })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-xs text-[#0B2545]"
              >
                <option>Floor Tiles</option>
                <option>Marble Flooring</option>
                <option>Wooden Flooring</option>
                <option>Wall Tiles</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Ceiling Design</label>
              <select
                value={intr.ceilingDesign || 'False Ceiling Cove'}
                onChange={(e) => updateIntr({ ceilingDesign: e.target.value as UserProjectConfig['interior']['ceilingDesign'] })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-xs text-[#0B2545]"
              >
                <option>Plain</option>
                <option>False Ceiling Cove</option>
                <option>Coffered Wood</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Lighting Fixture</label>
              <select
                value={intr.lightingFixture || 'Linear Cove'}
                onChange={(e) => updateIntr({ lightingFixture: e.target.value as UserProjectConfig['interior']['lightingFixture'] })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-xs text-[#0B2545]"
              >
                <option>Recessed LED</option>
                <option>Linear Cove</option>
                <option>Warm Pendant</option>
                <option>Chandelier</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Lighting Mood</label>
              <select
                value={intr.lightingMood}
                onChange={(e) => updateIntr({ lightingMood: e.target.value as UserProjectConfig['interior']['lightingMood'] })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-xs text-[#0B2545]"
              >
                <option>Cool Cyber</option>
                <option>Warm Ambient</option>
                <option>Daylight Neutral</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 items-center">
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Furniture Layout</label>
              <select
                value={intr.furnitureLayout}
                onChange={(e) => updateIntr({ furnitureLayout: e.target.value as UserProjectConfig['interior']['furnitureLayout'] })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-xs text-[#0B2545]"
              >
                <option>Compact</option>
                <option>Balanced</option>
                <option>Spacious</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Room Area Scale ({Math.round(activeSpace.defaultAreaSqft * areaScale)} sf)</label>
              <input
                type="range"
                min={0.7}
                max={1.8}
                step={0.1}
                value={areaScale}
                onChange={(e) => setAreaScale(Number(e.target.value))}
                className="w-full accent-[#087BFF]"
              />
            </div>
          </div>

          {/* Floor Swatches + Toggles */}
          <div>
            <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1.5">Floor Tone</label>
            <div className="flex flex-wrap items-center gap-2">
              {FLOOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => updateIntr({ floorColor: hex })}
                  style={{ backgroundColor: hex }}
                  className={`w-6 h-6 rounded-full border-2 ${intr.floorColor === hex ? 'border-[#087BFF] scale-110 ring-2 ring-[#21D4FD]/60' : 'border-slate-300'}`}
                  aria-label={`Floor color ${hex}`}
                />
              ))}
              <input
                type="color"
                value={intr.floorColor}
                onChange={(e) => updateIntr({ floorColor: e.target.value })}
                className="w-6 h-6 rounded border border-sky-300 cursor-pointer"
                aria-label="Custom floor color"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#0B2545]">
              <input
                type="checkbox"
                checked={Boolean(intr.curtainsEnabled)}
                onChange={(e) => updateIntr({ curtainsEnabled: e.target.checked })}
                className="accent-[#087BFF]"
              />
              <span>Window Curtains</span>
            </label>
            {intr.curtainsEnabled && (
              <input
                type="color"
                value={intr.curtainColor || '#dbeafe'}
                onChange={(e) => updateIntr({ curtainColor: e.target.value })}
                className="w-6 h-6 rounded border border-sky-300 cursor-pointer"
                aria-label="Curtain color"
              />
            )}
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#0B2545]">
              <input
                type="checkbox"
                checked={intr.decorEnabled !== false}
                onChange={(e) => updateIntr({ decorEnabled: e.target.checked })}
                className="accent-[#087BFF]"
              />
              <span>Decorative Accents</span>
            </label>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-[#36567D] mb-1">Brand / Material Preference Note</label>
            <input
              type="text"
              value={intr.brandNote || ''}
              onChange={(e) => updateIntr({ brandNote: e.target.value })}
              placeholder="e.g., Asian Paints Royale, Kajaria vitrified, Greenply..."
              className="w-full px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-xs text-[#0B2545]"
            />
          </div>
        </div>
      </div>

      {/* Detailed 12-Category INR Cost Breakdown + Editable Rates + Alternatives */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 lightning-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-sky-200 flex flex-wrap items-center justify-between gap-2 bg-sky-50/70">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B2545]">
                12-Category INR Cost Breakdown — {activeSpace.label} ({activeStyleId})
              </h2>
              <p className="text-[11px] text-[#36567D]">
                Style multiplier {activeStyleSpec.multiplier.toFixed(2)}× automatically updates furniture, flooring, lighting &amp; decor costs. Baseline figures are DEMO estimates.
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-[#087BFF]">
              Room Total: {formatCompactINR(detailed.roomTotal)}
            </span>
          </div>

          <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-white border-b border-sky-100 text-[11px]">
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#55749B]">Flooring (₹/sf)</label>
              <input
                type="number"
                placeholder="Auto"
                value={rateOverrides.flooring ?? ''}
                onChange={(e) => setRate('flooring', e.target.value)}
                className="w-full mt-0.5 px-2 py-1 rounded border border-sky-200 font-mono text-[#0B2545]"
              />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#55749B]">Wall Tiles (₹/sf)</label>
              <input
                type="number"
                placeholder="Auto"
                value={rateOverrides.wallTiles ?? ''}
                onChange={(e) => setRate('wallTiles', e.target.value)}
                className="w-full mt-0.5 px-2 py-1 rounded border border-sky-200 font-mono text-[#0B2545]"
              />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#55749B]">Wall Paint (₹/sf)</label>
              <input
                type="number"
                placeholder="34"
                value={rateOverrides.painting ?? ''}
                onChange={(e) => setRate('painting', e.target.value)}
                className="w-full mt-0.5 px-2 py-1 rounded border border-sky-200 font-mono text-[#0B2545]"
              />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#55749B]">Ceiling (₹/sf)</label>
              <input
                type="number"
                placeholder="Auto"
                value={rateOverrides.ceiling ?? ''}
                onChange={(e) => setRate('ceiling', e.target.value)}
                className="w-full mt-0.5 px-2 py-1 rounded border border-sky-200 font-mono text-[#0B2545]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sky-100/70 font-mono text-[10px] uppercase text-[#0B2545]">
                <tr>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Specification / Qty</th>
                  <th className="py-2.5 px-4 text-right">Estimate (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {detailed.lines.map((line) => (
                  <tr key={line.category} className="hover:bg-sky-50/50">
                    <td className="py-2.5 px-4 font-semibold text-[#0B2545]">{line.category}</td>
                    <td className="py-2.5 px-4 text-[#36567D]">{line.qtyLabel}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-[#0B2545] tabular-nums">
                      {line.amount > 0 ? `₹${line.amount.toLocaleString('en-IN')}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Budget / Standard / Premium Alternatives */}
        <div className="xl:col-span-4 space-y-4">
          <div className="lightning-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-[#0B2545]">Budget Alternatives</h3>
            <p className="text-[11px] text-[#36567D]">
              Compare indicative packages for your {detailed.roomBreakdown.length} included room(s).
            </p>
            <div className="space-y-2.5">
              {detailed.alternatives.map((alt) => (
                <div
                  key={alt.tier}
                  className={`rounded-xl p-3.5 border ${
                    alt.tier === 'Standard'
                      ? 'bg-[#087BFF]/8 border-[#087BFF]/45'
                      : 'bg-white border-sky-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-[#0B2545]">{alt.tier}</span>
                    <span className="font-mono text-sm font-bold text-[#087BFF]">{formatCompactINR(alt.total)}</span>
                  </div>
                  <p className="text-[11px] text-[#36567D] mt-1 leading-relaxed">{alt.note}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[10px] text-amber-900 leading-relaxed">
              <strong>DEMO ESTIMATE DISCLAIMER:</strong> Unit prices and material quantities are illustrative planning baselines, not live market quotes. Confirm rates with local contractors and interior vendors before ordering.
            </div>
          </div>
        </div>
      </div>

      {/* Step Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-sky-200">
        <button
          type="button"
          onClick={() => onNavigate('design-3d')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#36567D] hover:text-[#0B2545]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous: 3D Building Design</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('cost')}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm"
        >
          <span>Next: Cost Estimation</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
