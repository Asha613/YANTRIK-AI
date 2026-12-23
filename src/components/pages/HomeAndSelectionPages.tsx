import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Box,
  Building2,
  Calculator,
  CalendarClock,
  CheckCircle2,
  CloudSun,
  Layers,
  Loader2,
  Save,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArchitectureViewMode,
  BuildingModelId,
  IndexPageId,
  MaterialCustomization,
  QualityLevel,
  UserProjectConfig,
} from '../../types/yantrik';
import { PROJECT_BUILDING_CATALOG, getBuildingSpec } from '../../lib/neonArchitectureEngine';
import { BRICK_RATES, CONCRETE_RATES, calculateFullProjectCost } from '../../lib/projectPlanEngine';
import { DEFAULT_RATES_BY_QUALITY, formatCompactINR } from '../../lib/calculations';
import { NeonArchitectureViewer } from '../NeonArchitectureViewer';
import { TiltCard } from '../ui/TiltCard';

const inputCls =
  'w-full px-3 py-2 rounded-xl bg-white border border-sky-200 text-sm text-[#0B2545] focus:border-[#087BFF] focus:outline-none focus:ring-2 focus:ring-[#21D4FD]/30';
const labelCls = 'block text-[11px] font-mono uppercase tracking-wider text-[#36567D] mb-1';

export const HomePage: React.FC<{
  config: UserProjectConfig;
  onNavigate: (page: IndexPageId) => void;
  onOpenAssistant: () => void;
}> = ({ config, onNavigate, onOpenAssistant }) => {
  const spec = getBuildingSpec(config.modelId);
  const cost = calculateFullProjectCost(config);

  const capabilities = [
    { icon: Building2, title: '10+ Distinct 3D Buildings', desc: 'Interactive neon wireframe, realistic, blueprint, and hybrid architectural models.', page: 'project-selection' as IndexPageId },
    { icon: CalendarClock, title: 'AI Construction Planning', desc: 'Personalized 14-stage build roadmap, work dependencies, and live schedule review.', page: 'planning' as IndexPageId },
    { icon: Layers, title: '3D Interior Studio', desc: 'Customize 10 rooms, 27 unique designs, 12 styles, per-wall paints & INR costing.', page: 'interior' as IndexPageId },
    { icon: Calculator, title: 'Transparent INR Costing', desc: 'Editable rates for cement, steel, bricks, sand, MEP, interiors, and PDF/Excel export.', page: 'cost' as IndexPageId },
    { icon: CloudSun, title: 'Live Weather Intelligence', desc: 'Real Open-Meteo forecasts with construction safety and curing guidance.', page: 'weather' as IndexPageId },
    { icon: ShieldCheck, title: 'CISA · Image & Safety AI', desc: 'Fast separate scanners for cracks, structural damage & defects, and site safety.', page: 'objectives' as IndexPageId },
  ];

  return (
    <div className="space-y-10">
      {/* Radiant Lightning Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#087BFF]/30 text-[11px] font-mono font-semibold text-[#087BFF] shadow-sm">
            <Zap className="w-3.5 h-3.5 fill-[#21D4FD] text-[#087BFF]" />
            <span>LIGHTNING ARCHITECTURE EDITION</span>
          </div>

          <h1 className="font-hero text-3xl sm:text-5xl font-bold tracking-tight text-[#0B2545] leading-[1.1]">
            Design, Plan &amp; Price Your{' '}
            <span className="bg-gradient-to-r from-[#087BFF] via-[#00B8F4] to-[#635BFF] bg-clip-text text-transparent">
              Entire Build
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#36567D] leading-relaxed max-w-xl">
            YANTRIK AI unites interactive 3D architectural visualization, personalized construction planning, interior design, honest INR cost estimation, live site weather, and multimodal AI assistance inside one organized portal.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('project-selection')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-sm shadow-[0_10px_25px_rgba(8,123,255,0.35)] hover:brightness-110 transition-all"
            >
              <span>Start Project Setup</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('design-3d')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#087BFF]/30 text-[#0B2545] font-display font-semibold text-sm hover:border-[#087BFF] hover:text-[#087BFF] transition-colors shadow-sm"
            >
              <Box className="w-4 h-4 text-[#087BFF]" />
              <span>Explore 3D Studio</span>
            </button>
            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-indigo-50 border border-[#635BFF]/30 text-[#4942D4] font-display font-semibold text-sm hover:bg-indigo-100 transition-colors"
            >
              <Bot className="w-4 h-4" />
              <span>Ask AI</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3">
            <div className="lightning-card rounded-xl p-3">
              <p className="text-[10px] font-mono uppercase text-[#55749B]">Active Model</p>
              <p className="font-display text-sm font-bold text-[#0B2545] truncate mt-0.5">{spec.shortLabel}</p>
            </div>
            <div className="lightning-card rounded-xl p-3">
              <p className="text-[10px] font-mono uppercase text-[#55749B]">Built-up Area</p>
              <p className="font-mono text-sm font-bold text-[#087BFF] mt-0.5">{config.builtUpAreaSqft.toLocaleString('en-IN')} sf</p>
            </div>
            <div className="lightning-card rounded-xl p-3">
              <p className="text-[10px] font-mono uppercase text-[#55749B]">Est. Budget</p>
              <p className="font-mono text-sm font-bold text-[#0B2545] mt-0.5">{formatCompactINR(cost.grandTotal)}</p>
            </div>
          </div>
        </div>

        {/* Live 3D Holographic Projector */}
        <div className="lg:col-span-6">
          <div className="blueprint-frame rounded-2xl overflow-hidden bg-[#08214A] h-[360px] sm:h-[430px] relative">
            <NeonArchitectureViewer
              modelId={config.modelId}
              floors={config.floors}
              exteriorColor={config.exteriorColor}
              roofStyle={config.roofStyle}
              balconyStyle={config.balconyStyle}
              viewMode="neon"
              autoRotate
              allowFullscreen
            />
            <div
              className="pointer-events-none absolute bottom-3 left-3 right-3 px-3.5 py-2 rounded-xl flex items-center justify-between text-[11px] font-mono text-[#8CEBFF] border border-[#21D4FD]/30"
              style={{ backgroundColor: 'rgba(8, 25, 58, 0.88)' }}
            >
              <span>{spec.name.toUpperCase()}</span>
              <span>{spec.architecturalSignature}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="energy-line rounded-full" />

      {/* Core Capabilities Grid */}
      <section className="space-y-4">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Platform Capabilities</p>
          <h2 className="font-hero text-2xl sm:text-3xl font-bold text-[#0B2545] mt-1">
            Everything Organized Into Dedicated Pages
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <TiltCard key={cap.title} className="rounded-2xl">
                <button
                  type="button"
                  onClick={() => onNavigate(cap.page)}
                  className="w-full h-full lightning-card rounded-2xl p-5 text-left group flex flex-col gap-3"
                >
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#087BFF]/15 to-[#21D4FD]/25 border border-[#087BFF]/25 flex items-center justify-center text-[#087BFF] group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0B2545] group-hover:text-[#087BFF] transition-colors">
                      {cap.title}
                    </h3>
                    <p className="text-xs text-[#36567D] mt-1 leading-relaxed">{cap.desc}</p>
                  </div>
                  <span className="mt-auto inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#087BFF]">
                    <span>Open Section</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </button>
              </TiltCard>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const ProjectSelectionPage: React.FC<{
  config: UserProjectConfig;
  onSelectModel: (modelId: BuildingModelId) => void;
  onNavigate: (page: IndexPageId) => void;
}> = ({ config, onSelectModel, onNavigate }) => {
  const [previewMode, setPreviewMode] = useState<ArchitectureViewMode>('neon');
  const activeSpec = getBuildingSpec(config.modelId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 02 · Project Setup</p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            Select Your Building Type
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
            Every building uses its own distinct architectural silhouette — veranda cottages, L-shaped gable homes, twin-wing atriums, vertical stair towers, pool villas, retail arcades, and shear-core towers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('requirements')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm shrink-0"
        >
          <span>Next: Requirements</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Live 3D Inspector for Selected Building */}
      <div className="lightning-card rounded-2xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 blueprint-frame rounded-xl overflow-hidden bg-[#08214A] h-72 sm:h-80 relative">
          <NeonArchitectureViewer
            modelId={config.modelId}
            floors={config.floors}
            exteriorColor={config.exteriorColor}
            roofStyle={config.roofStyle}
            balconyStyle={config.balconyStyle}
            viewMode={previewMode}
            autoRotate
            allowFullscreen
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {(['neon', 'realistic', 'blueprint', 'hybrid'] as ArchitectureViewMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPreviewMode(m)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-mono uppercase transition-colors ${
                  previewMode === m
                    ? 'bg-[#21D4FD] text-[#0B2545] font-bold'
                    : 'bg-[#08193A]/85 text-[#CDEAFF] border border-[#21D4FD]/30 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <span className="inline-block px-2.5 py-1 rounded-md bg-sky-100 text-[#087BFF] font-mono text-[10px] uppercase font-semibold">
            Selected · {activeSpec.category}
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2545]">{activeSpec.name}</h2>
          <p className="text-xs sm:text-sm text-[#36567D] leading-relaxed">{activeSpec.description}</p>
          <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5">
              <p className="text-[10px] font-mono text-[#55749B]">Architectural Signature</p>
              <p className="font-semibold text-[#0B2545] mt-0.5">{activeSpec.architecturalSignature}</p>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5">
              <p className="text-[10px] font-mono text-[#55749B]">Structural System</p>
              <p className="font-semibold text-[#0B2545] mt-0.5">{activeSpec.structuralSystem}</p>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5">
              <p className="text-[10px] font-mono text-[#55749B]">Default Area</p>
              <p className="font-mono font-bold text-[#087BFF] mt-0.5">{activeSpec.defaultAreaSqft.toLocaleString('en-IN')} sq ft</p>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5">
              <p className="text-[10px] font-mono text-[#55749B]">Default Floors</p>
              <p className="font-mono font-bold text-[#0B2545] mt-0.5">{activeSpec.defaultFloors} Floor(s)</p>
            </div>
          </div>
        </div>
      </div>

      {/* All 10 Building Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5">
        {PROJECT_BUILDING_CATALOG.map((item) => {
          const active = config.modelId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModel(item.id)}
              className={`rounded-2xl p-4 text-left transition-all border flex flex-col gap-2 ${
                active
                  ? 'bg-gradient-to-br from-[#087BFF] to-[#009EE8] text-white border-[#087BFF] shadow-[0_12px_28px_rgba(8,123,255,0.28)]'
                  : 'lightning-card text-[#0B2545]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[10px] font-mono uppercase font-semibold ${active ? 'text-sky-100' : 'text-[#087BFF]'}`}>
                  {item.category}
                </span>
                {active && <CheckCircle2 className="w-4 h-4 text-white shrink-0" />}
              </div>
              <h3 className={`font-display text-sm font-bold leading-snug ${active ? 'text-white' : 'text-[#0B2545]'}`}>
                {item.name}
              </h3>
              <p className={`text-[11px] leading-relaxed line-clamp-2 ${active ? 'text-sky-50' : 'text-[#36567D]'}`}>
                {item.architecturalSignature}
              </p>
              <div className={`mt-auto pt-2 border-t text-[10px] font-mono flex justify-between ${active ? 'border-white/25 text-sky-100' : 'border-sky-100 text-[#55749B]'}`}>
                <span>{item.defaultFloors}F</span>
                <span>{item.defaultAreaSqft.toLocaleString('en-IN')} sf</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Step Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-sky-200">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#36567D] hover:text-[#0B2545]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('requirements')}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm"
        >
          <span>Next: Construction Requirements</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const RequirementsPage: React.FC<{
  config: UserProjectConfig;
  onChange: (next: UserProjectConfig) => void;
  onSaveProject: () => void;
  onNavigate: (page: IndexPageId) => void;
}> = ({ config, onChange, onSaveProject, onNavigate }) => {
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const updateMat = <K extends keyof MaterialCustomization>(k: K, v: MaterialCustomization[K]) => {
    onChange({ ...config, materials: { ...config.materials, [k]: v } });
  };

  const applyQualityPreset = (q: QualityLevel) => {
    const r = DEFAULT_RATES_BY_QUALITY[q];
    onChange({
      ...config,
      quality: q,
      materials: {
        ...config.materials,
        cementTier: q,
        cementRate: r.cementPerBag,
        steelTier: q,
        steelRate: r.steelPerKg,
        sandRate: r.sandPerCft,
        aggregateRate: r.aggregatePerCft,
        tilesRate: r.tilesPerSqft,
        paintTier: q,
        paintRate: r.paintPerLitre,
        doorsWindowsTier: q,
        electricalRate: r.electricalPerSqft,
        plumbingRate: r.plumbingPerSqft,
        labourRate: r.labourPerSqft,
        equipmentRate: r.equipmentPerSqft,
        transportRate: r.transportPerSqft,
      },
    });
  };

  const explainChoices = async () => {
    setLoadingAi(true);
    setAiNote(null);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Briefly explain in plain language the pros, cons, and best value choices for my selected materials: ${config.materials.brickType}, ${config.materials.concreteGrade} concrete, ${config.materials.steelGrade}, ${config.materials.flooringType}, ${config.quality} quality for a ${config.builtUpAreaSqft} sq ft ${config.floors}-floor project in ${config.location}.`,
        }),
      });
      const data = await res.json();
      setAiNote(res.ok ? data.reply : data.error || 'AI explanation unavailable.');
    } catch {
      setAiNote('Network error reaching the AI service.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 03 · Requirements &amp; Materials</p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            Construction Requirements
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
            Configure dimensions, location, quality tier, and editable material rates. Changes instantly recalculate your personalized plan, 3D floor count, and INR estimate.
          </p>
        </div>
        <button
          type="button"
          onClick={onSaveProject}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#087BFF]/40 text-[#087BFF] hover:bg-sky-50 font-display font-bold text-xs shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>Save Configuration</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Dimensions & Basic Specs */}
        <div className="lg:col-span-6 lightning-card rounded-2xl p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-[#0B2545]">Plot &amp; Building Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className={labelCls}>Project Name</label>
              <input value={config.name} onChange={(e) => onChange({ ...config, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Location (City, State)</label>
              <input value={config.location} onChange={(e) => onChange({ ...config, location: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Start Date</label>
              <input type="date" value={config.startDate} onChange={(e) => onChange({ ...config, startDate: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Plot Area (sq ft)</label>
              <input type="number" min={200} value={config.plotAreaSqft} onChange={(e) => onChange({ ...config, plotAreaSqft: Number(e.target.value) })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Built-up Area (sq ft)</label>
              <input type="number" min={300} value={config.builtUpAreaSqft} onChange={(e) => onChange({ ...config, builtUpAreaSqft: Number(e.target.value) })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Floors</label>
              <input type="number" min={1} max={12} value={config.floors} onChange={(e) => onChange({ ...config, floors: Math.max(1, Math.min(12, Number(e.target.value))) })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Bedrooms</label>
              <input type="number" min={0} max={15} value={config.bedrooms} onChange={(e) => onChange({ ...config, bedrooms: Number(e.target.value) })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Bathrooms</label>
              <input type="number" min={1} max={15} value={config.bathrooms} onChange={(e) => onChange({ ...config, bathrooms: Number(e.target.value) })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Target Budget (₹ INR)</label>
              <input type="number" step={50000} value={config.desiredBudget} onChange={(e) => onChange({ ...config, desiredBudget: Number(e.target.value) })} className={inputCls} />
            </div>
          </div>

          <div className="pt-2">
            <label className={labelCls}>Construction Quality Preset (Auto-fills indicative INR rates)</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Basic', 'Standard', 'Premium'] as QualityLevel[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => applyQualityPreset(q)}
                  className={`py-2 rounded-xl text-xs font-display font-bold border transition-colors ${
                    config.quality === q
                      ? 'bg-[#087BFF] text-white border-[#087BFF]'
                      : 'bg-white text-[#36567D] border-sky-200 hover:border-[#087BFF]'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Material Preferences & Rates */}
        <div className="lg:col-span-6 lightning-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0B2545]">Material Preferences &amp; INR Rates</h2>
            <span className="text-[10px] font-mono text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
              DEMO RATES · EDITABLE
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className={labelCls}>Brick / Block Type</label>
              <select
                value={config.materials.brickType}
                onChange={(e) => {
                  const t = e.target.value as MaterialCustomization['brickType'];
                  onChange({ ...config, materials: { ...config.materials, brickType: t, brickRate: BRICK_RATES[t] } });
                }}
                className={inputCls}
              >
                {Object.keys(BRICK_RATES).map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Concrete Grade</label>
              <select
                value={config.materials.concreteGrade}
                onChange={(e) => {
                  const g = e.target.value as MaterialCustomization['concreteGrade'];
                  onChange({ ...config, materials: { ...config.materials, concreteGrade: g, concreteRate: CONCRETE_RATES[g] } });
                }}
                className={inputCls}
              >
                {Object.keys(CONCRETE_RATES).map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Flooring Finish</label>
              <select value={config.materials.flooringType} onChange={(e) => updateMat('flooringType', e.target.value as MaterialCustomization['flooringType'])} className={inputCls}>
                <option>Vitrified Tiles</option>
                <option>Granite</option>
                <option>Marble</option>
                <option>Wooden Laminate</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Sand Type</label>
              <select value={config.materials.sandType} onChange={(e) => updateMat('sandType', e.target.value as MaterialCustomization['sandType'])} className={inputCls}>
                <option>M-Sand</option>
                <option>River Sand</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Cement (₹ / 50kg bag)</label>
              <input type="number" value={config.materials.cementRate} onChange={(e) => updateMat('cementRate', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>TMT Steel (₹ / kg)</label>
              <input type="number" value={config.materials.steelRate} onChange={(e) => updateMat('steelRate', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Labour (₹ / sq ft)</label>
              <input type="number" value={config.materials.labourRate} onChange={(e) => updateMat('labourRate', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Tiles / Flooring (₹ / sq ft)</label>
              <input type="number" value={config.materials.tilesRate} onChange={(e) => updateMat('tilesRate', Number(e.target.value))} className={inputCls} />
            </div>
          </div>

          <button
            type="button"
            onClick={explainChoices}
            disabled={loadingAi}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#635BFF] to-[#087BFF] text-white font-display font-bold text-xs hover:brightness-110 transition-all disabled:opacity-60"
          >
            {loadingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Ask AI to Explain Material Choices</span>
          </button>

          {aiNote && (
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-xs yantrik-md max-h-56 overflow-y-auto">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiNote}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      {/* Step Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-sky-200">
        <button
          type="button"
          onClick={() => onNavigate('project-selection')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#36567D] hover:text-[#0B2545]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous: Project Selection</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('planning')}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm"
        >
          <span>Next: AI Construction Planning</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
