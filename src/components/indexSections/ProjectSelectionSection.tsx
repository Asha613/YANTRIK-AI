import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, Save, SlidersHorizontal } from 'lucide-react';
import { BuildingModelId, QualityLevel, UserProjectConfig } from '../../types/yantrik';
import { PROJECT_BUILDING_CATALOG, getBuildingSpec } from '../../lib/neonArchitectureEngine';
import { NeonArchitectureViewer } from '../NeonArchitectureViewer';
import { formatCompactINR } from '../../lib/calculations';

interface Props {
  config: UserProjectConfig;
  onChange: (next: UserProjectConfig) => void;
  onSaveProject: () => Promise<void>;
  onJumpNext: (sectionId: string) => void;
}

export const ProjectSelectionSection: React.FC<Props> = ({
  config,
  onChange,
  onSaveProject,
  onJumpNext,
}) => {
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [saving, setSaving] = useState(false);

  const activeSpec = getBuildingSpec(config.modelId);

  const handleSelectModel = (modelId: BuildingModelId) => {
    const spec = getBuildingSpec(modelId);
    onChange({
      ...config,
      modelId,
      name: `My ${spec.shortLabel}`,
      floors: spec.defaultFloors,
      builtUpAreaSqft: spec.defaultAreaSqft,
      plotAreaSqft: Math.max(config.plotAreaSqft, Math.round(spec.defaultAreaSqft / Math.max(1, spec.defaultFloors) * 1.25)),
      bedrooms: spec.defaultBedrooms,
      bathrooms: spec.defaultBathrooms,
      roofStyle: spec.defaultRoof,
      balconyStyle: spec.defaultBalcony,
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveProject();
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="select-project" className="scroll-mt-24 py-14 sm:py-16 border-t border-cyan-500/15">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#21D4FD] uppercase mb-2">
            Step 01 — Project Selection &amp; Requirements
          </p>
          <h2 className="font-hero text-2xl sm:text-4xl font-bold text-[#F4FAFF] tracking-wide">
            LET&apos;S BUILD YOUR DREAM PROJECT
          </h2>
          <p className="text-sm sm:text-base text-[#94A9BF] mt-2 max-w-2xl">
            Choose your building type and customize every construction requirement according to your preferences.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setWizardStep(1)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              wizardStep === 1
                ? 'bg-[#21D4FD] text-[#050A14]'
                : 'bg-[#0B1424] border border-slate-800 text-[#94A9BF] hover:text-white'
            }`}
          >
            1. Choose Type
          </button>
          <button
            type="button"
            onClick={() => setWizardStep(2)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              wizardStep === 2
                ? 'bg-[#21D4FD] text-[#050A14]'
                : 'bg-[#0B1424] border border-slate-800 text-[#94A9BF] hover:text-white'
            }`}
          >
            2. Requirements
          </button>
        </div>
      </div>

      {/* Live Selected 3D Preview + Catalog Grid */}
      {wizardStep === 1 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-3">
            {PROJECT_BUILDING_CATALOG.map((item) => {
              const selected =
                config.modelId === item.id ||
                (config.modelId === 'house' && item.id === 'independent_house') ||
                (config.modelId === 'highrise' && item.id === 'apartment');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectModel(item.id)}
                  data-magnetic="true"
                  className={`text-left rounded-xl p-4 transition-all border ${
                    selected
                      ? 'bg-[#087BFF]/18 border-[#21D4FD] shadow-[0_0_24px_rgba(33,212,253,0.18)]'
                      : 'bg-[#0B1424]/85 border-cyan-500/15 hover:border-[#21D4FD]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#21D4FD]">
                      {item.category}
                    </span>
                    {selected && <CheckCircle2 className="w-4 h-4 text-[#39D98A] shrink-0" />}
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-semibold text-[#F4FAFF] mt-1.5 leading-snug">
                    {item.shortLabel}
                  </h3>
                  <p className="text-[11px] font-mono text-[#94A9BF] mt-1">
                    {item.defaultFloors} Floor{item.defaultFloors > 1 ? 's' : ''} · {item.defaultAreaSqft.toLocaleString('en-IN')} sq ft
                  </p>
                  <p className="text-[11px] text-[#94A9BF]/90 mt-2 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="blueprint-frame rounded-2xl overflow-hidden border border-[#21D4FD]/35 bg-[#050A14] h-[340px] sm:h-[380px] relative">
              <NeonArchitectureViewer
                modelId={config.modelId}
                floors={config.floors}
                exteriorColor={config.exteriorColor}
                roofStyle={config.roofStyle}
                balconyStyle={config.balconyStyle}
                viewMode="neon"
                compact
                autoRotate
              />
              <div
                className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg border border-[#21D4FD]/30 px-3.5 py-2.5 flex items-center justify-between gap-3"
                style={{ backgroundColor: 'rgba(5, 10, 20, 0.88)' }}
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-white truncate">
                    {activeSpec.name}
                  </p>
                  <p className="text-[11px] font-mono text-[#8CEBFF] truncate">
                    {activeSpec.structuralSystem}
                  </p>
                </div>
                <span className="font-mono text-[10px] text-[#21D4FD] shrink-0">LIVE 3D</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setWizardStep(2)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#21D4FD] text-[#050A14] font-display font-bold text-sm hover:brightness-110 transition-all"
            >
              <span>Customize Requirements for {activeSpec.shortLabel}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div id="requirements" className="glow-surface rounded-2xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="w-5 h-5 text-[#21D4FD]" />
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Construction Requirements — {activeSpec.name}
                </h3>
                <p className="text-xs text-[#94A9BF]">
                  Every value updates your 3D building model, 14-stage schedule, and INR estimate in real time.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setWizardStep(1)}
              className="text-xs text-[#8CEBFF] hover:text-white underline"
            >
              Change building type
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-xs text-[#94A9BF]">Project Name</span>
              <input
                value={config.name}
                onChange={(e) => onChange({ ...config, name: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Location (City, State)</span>
              <input
                value={config.location}
                onChange={(e) => onChange({ ...config, location: e.target.value })}
                placeholder="e.g., Hyderabad, Telangana"
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Expected Start Date</span>
              <input
                type="date"
                value={config.startDate}
                onChange={(e) => onChange({ ...config, startDate: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Plot Area (sq. ft.)</span>
              <input
                type="number"
                min={300}
                max={50000}
                value={config.plotAreaSqft}
                onChange={(e) => onChange({ ...config, plotAreaSqft: Math.max(300, Number(e.target.value) || 300) })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 font-mono text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Built-Up Area (sq. ft.)</span>
              <input
                type="number"
                min={300}
                max={100000}
                value={config.builtUpAreaSqft}
                onChange={(e) => onChange({ ...config, builtUpAreaSqft: Math.max(300, Number(e.target.value) || 300) })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 font-mono text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Number of Floors: <strong className="text-[#21D4FD] font-mono">{config.floors}</strong></span>
              <input
                type="range"
                min={1}
                max={12}
                value={config.floors}
                onChange={(e) => onChange({ ...config, floors: Number(e.target.value) })}
                className="mt-3 w-full accent-[#21D4FD]"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Bedrooms</span>
              <input
                type="number"
                min={0}
                max={20}
                value={config.bedrooms}
                onChange={(e) => onChange({ ...config, bedrooms: Math.max(0, Number(e.target.value) || 0) })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 font-mono text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Bathrooms</span>
              <input
                type="number"
                min={1}
                max={20}
                value={config.bathrooms}
                onChange={(e) => onChange({ ...config, bathrooms: Math.max(1, Number(e.target.value) || 1) })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 font-mono text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Desired Budget: <strong className="text-[#8CEBFF] font-mono">{formatCompactINR(config.desiredBudget)}</strong></span>
              <input
                type="number"
                min={500000}
                step={100000}
                value={config.desiredBudget}
                onChange={(e) => onChange({ ...config, desiredBudget: Math.max(500000, Number(e.target.value) || 500000) })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 font-mono text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Architectural Style</span>
              <select
                value={config.architecturalStyle}
                onChange={(e) => onChange({ ...config, architecturalStyle: e.target.value as UserProjectConfig['architecturalStyle'] })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              >
                {['Modern', 'Contemporary', 'Minimalist', 'Traditional', 'Industrial', 'Luxury'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs text-[#94A9BF]">Construction Quality</span>
              <select
                value={config.quality}
                onChange={(e) => onChange({ ...config, quality: e.target.value as QualityLevel })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              >
                <option value="Basic">Basic (Economy)</option>
                <option value="Standard">Standard (Balanced)</option>
                <option value="Premium">Premium (Luxury)</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#21D4FD]/50 text-[#8CEBFF] hover:bg-[#087BFF]/20 text-xs font-semibold transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving…' : 'Save Project to Workspace'}</span>
            </button>
            <button
              type="button"
              onClick={() => onJumpNext('materials')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#087BFF] to-[#21D4FD] text-[#050A14] font-display font-bold text-xs hover:brightness-110 transition-all"
            >
              <span>Continue to Materials &amp; Budget</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
