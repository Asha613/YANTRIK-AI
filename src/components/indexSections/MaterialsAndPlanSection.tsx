import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CalendarClock, ChevronDown, ChevronUp, Loader2, Sparkles } from 'lucide-react';
import { CustomPlanStage, MaterialCustomization, QualityLevel, UserProjectConfig } from '../../types/yantrik';
import { BRICK_RATES, CONCRETE_RATES, calculateFullProjectCost } from '../../lib/projectPlanEngine';
import { DEFAULT_RATES_BY_QUALITY, formatCompactINR, formatINR } from '../../lib/calculations';

interface Props {
  config: UserProjectConfig;
  onChange: (next: UserProjectConfig) => void;
  stages: CustomPlanStage[];
  onStagesChange: (next: CustomPlanStage[]) => void;
  onRegeneratePlan: () => void;
}

export const MaterialsAndPlanSection: React.FC<Props> = ({
  config,
  onChange,
  stages,
  onStagesChange,
  onRegeneratePlan,
}) => {
  const [aiAdvice, setAiAdvice] = useState('');
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [expandAllStages, setExpandAllStages] = useState(false);
  const [aiScheduleNote, setAiScheduleNote] = useState('');
  const [loadingSchedAI, setLoadingSchedAI] = useState(false);

  const m = config.materials;
  const cost = calculateFullProjectCost(config);

  const setMat = (patch: Partial<MaterialCustomization>) => {
    onChange({ ...config, materials: { ...m, ...patch } });
  };

  const applyQualityPreset = (q: QualityLevel) => {
    const r = DEFAULT_RATES_BY_QUALITY[q];
    onChange({
      ...config,
      quality: q,
      materials: {
        ...m,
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

  const askMaterialAI = async () => {
    setLoadingAdvice(true);
    setAiAdvice('');
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `In simple beginner-friendly English, explain how my chosen materials affect cost, durability, and thermal comfort for this ${config.builtUpAreaSqft} sq ft ${config.floors}-floor project in ${config.location}. Suggest one smart saving tip.`,
          projectContext: `Materials: Cement ${m.cementTier} (${m.cementBrand}, ₹${m.cementRate}/bag), Steel ${m.steelTier} (${m.steelGrade}, ₹${m.steelRate}/kg), Wall unit: ${m.brickType} (₹${m.brickRate}), Concrete: ${m.concreteGrade} (₹${m.concreteRate}/m³), Sand: ${m.sandType}, Flooring: ${m.flooringType} (₹${m.tilesRate}/sq ft). Total Estimate: ${formatINR(cost.grandTotal)}. Desired budget: ${formatINR(config.desiredBudget)}.`,
        }),
      });
      const data = await res.json();
      setAiAdvice(res.ok ? data.reply : data.error || 'AI explanation unavailable right now.');
    } catch {
      setAiAdvice('Unable to reach the server AI right now.');
    } finally {
      setLoadingAdvice(false);
    }
  };

  const askScheduleAI = async () => {
    setLoadingSchedAI(true);
    setAiScheduleNote('');
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Review my personalized ${stages.length}-stage construction schedule starting ${config.startDate} ending ${stages[stages.length - 1]?.endDate}. Highlight top 3 bottlenecks, weather considerations in ${config.location}, and practical ways to keep on schedule.`,
          projectContext: stages.map((s) => `${s.name}: ${s.durationDays}d (${s.startDate} to ${s.endDate})`).join('\n'),
        }),
      });
      const data = await res.json();
      setAiScheduleNote(res.ok ? data.reply : data.error || 'Schedule review unavailable.');
    } catch {
      setAiScheduleNote('Unable to contact AI server.');
    } finally {
      setLoadingSchedAI(false);
    }
  };

  const totalDays = stages.reduce((sum, s) => sum + s.durationDays, 0);
  const finalEndDate = stages[stages.length - 1]?.endDate || config.startDate;
  const budgetDiff = config.desiredBudget - cost.grandTotal;
  const visibleStages = expandAllStages ? stages : stages.slice(0, 6);

  return (
    <>
      {/* SECTION 4: MATERIALS & BUDGET */}
      <section id="materials" className="scroll-mt-24 py-14 sm:py-16 border-t border-cyan-500/15">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#21D4FD] uppercase mb-2">
              Step 02 — Materials &amp; Budget
            </p>
            <h2 className="font-hero text-2xl sm:text-4xl font-bold text-[#F4FAFF] tracking-wide">
              BUILD IT YOUR WAY
            </h2>
            <p className="text-sm text-[#94A9BF] mt-2 max-w-2xl">
              Customize material grades, brands, and editable INR unit prices. Demonstration rates are indicative only — never live market quotes.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['Basic', 'Standard', 'Premium'] as QualityLevel[]).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => applyQualityPreset(q)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  config.quality === q
                    ? 'bg-[#21D4FD] text-[#050A14] border-[#21D4FD]'
                    : 'bg-[#0B1424] border-slate-700 text-[#94A9BF] hover:text-white'
                }`}
              >
                {q} Preset
              </button>
            ))}
          </div>
        </div>

        {/* Live Cost Impact Strip */}
        <div className="mb-6 rounded-xl border border-[#21D4FD]/30 bg-[#0B1424] p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <p className="text-[#94A9BF] font-mono">Materials Subtotal</p>
            <p className="font-mono text-lg font-bold text-[#F4FAFF] tabular-nums">{formatCompactINR(cost.materialTotal)}</p>
          </div>
          <div>
            <p className="text-[#94A9BF] font-mono">Estimated Grand Total</p>
            <p className="font-mono text-lg font-bold text-[#21D4FD] tabular-nums">{formatCompactINR(cost.grandTotal)}</p>
          </div>
          <div>
            <p className="text-[#94A9BF] font-mono">Rate / sq. ft.</p>
            <p className="font-mono text-lg font-bold text-[#8CEBFF] tabular-nums">{formatINR(cost.costPerSqft)}</p>
          </div>
          <div>
            <p className="text-[#94A9BF] font-mono">Vs Desired Budget</p>
            <p className={`font-mono text-lg font-bold tabular-nums ${budgetDiff >= 0 ? 'text-[#39D98A]' : 'text-[#FF5268]'}`}>
              {budgetDiff >= 0 ? `${formatCompactINR(budgetDiff)} under` : `${formatCompactINR(Math.abs(budgetDiff))} over`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Cement */}
          <div className="glow-surface rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-sm font-semibold text-white">Cement</h3>
              <span className="font-mono text-[11px] text-[#8CEBFF]">{cost.cementQty} bags</span>
            </div>
            <select
              value={m.cementTier}
              onChange={(e) => {
                const t = e.target.value as QualityLevel;
                setMat({ cementTier: t, cementRate: DEFAULT_RATES_BY_QUALITY[t].cementPerBag });
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white"
            >
              <option value="Basic">Standard Grade</option>
              <option value="Standard">Standard Plus (OPC 53/PPC)</option>
              <option value="Premium">Premium Grade</option>
            </select>
            <input
              value={m.cementBrand}
              onChange={(e) => setMat({ cementBrand: e.target.value })}
              placeholder="Custom brand (optional)"
              className="w-full px-3 py-1.5 rounded-lg bg-[#050A14] border border-slate-800 text-xs text-white"
            />
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Rate (₹/bag)</span>
              <input
                type="number"
                value={m.cementRate}
                onChange={(e) => setMat({ cementRate: Math.max(100, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
          </div>

          {/* Steel */}
          <div className="glow-surface rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-sm font-semibold text-white">Steel (TMT)</h3>
              <span className="font-mono text-[11px] text-[#8CEBFF]">{cost.steelQty.toLocaleString('en-IN')} kg</span>
            </div>
            <select
              value={m.steelTier}
              onChange={(e) => {
                const t = e.target.value as QualityLevel;
                setMat({ steelTier: t, steelRate: DEFAULT_RATES_BY_QUALITY[t].steelPerKg });
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white"
            >
              <option value="Basic">Standard Fe 500</option>
              <option value="Standard">Fe 550D Structural</option>
              <option value="Premium">Premium Corrosion-Resistant</option>
            </select>
            <input
              value={m.steelGrade}
              onChange={(e) => setMat({ steelGrade: e.target.value })}
              placeholder="Custom grade / brand"
              className="w-full px-3 py-1.5 rounded-lg bg-[#050A14] border border-slate-800 text-xs text-white"
            />
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Rate (₹/kg)</span>
              <input
                type="number"
                value={m.steelRate}
                onChange={(e) => setMat({ steelRate: Math.max(30, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
          </div>

          {/* Bricks / Blocks */}
          <div className="glow-surface rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-sm font-semibold text-white">Bricks / Blocks</h3>
              <span className="font-mono text-[11px] text-[#8CEBFF]">{cost.brickQty.toLocaleString('en-IN')} nos</span>
            </div>
            <select
              value={m.brickType}
              onChange={(e) => {
                const b = e.target.value as MaterialCustomization['brickType'];
                setMat({ brickType: b, brickRate: BRICK_RATES[b] });
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white"
            >
              <option value="Red Clay Bricks">Red Clay Bricks</option>
              <option value="Fly Ash Bricks">Fly Ash Bricks</option>
              <option value="Concrete Blocks">Concrete Blocks</option>
              <option value="AAC Blocks">AAC Blocks (Lightweight)</option>
            </select>
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Rate (₹/unit)</span>
              <input
                type="number"
                step="0.5"
                value={m.brickRate}
                onChange={(e) => setMat({ brickRate: Math.max(1, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
            <p className="text-[11px] text-[#94A9BF]">AAC blocks reduce dead load &amp; speed up masonry.</p>
          </div>

          {/* Sand & Aggregate */}
          <div className="glow-surface rounded-xl p-4 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Sand &amp; Aggregate</h3>
            <select
              value={m.sandType}
              onChange={(e) => setMat({ sandType: e.target.value as 'River Sand' | 'M-Sand' })}
              className="w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white"
            >
              <option value="M-Sand">M-Sand (Manufactured)</option>
              <option value="River Sand">River Sand</option>
            </select>
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Sand (₹/cu.ft)</span>
              <input
                type="number"
                value={m.sandRate}
                onChange={(e) => setMat({ sandRate: Math.max(10, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Aggregate (₹/cu.ft)</span>
              <input
                type="number"
                value={m.aggregateRate}
                onChange={(e) => setMat({ aggregateRate: Math.max(10, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
          </div>

          {/* Concrete & Flooring */}
          <div className="glow-surface rounded-xl p-4 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Concrete &amp; Flooring</h3>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={m.concreteGrade}
                onChange={(e) => {
                  const g = e.target.value as MaterialCustomization['concreteGrade'];
                  setMat({ concreteGrade: g, concreteRate: CONCRETE_RATES[g] });
                }}
                className="px-2.5 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white"
              >
                {(['M20', 'M25', 'M30', 'M35'] as const).map((g) => (
                  <option key={g} value={g}>{g} RMC</option>
                ))}
              </select>
              <select
                value={m.flooringType}
                onChange={(e) => setMat({ flooringType: e.target.value as MaterialCustomization['flooringType'] })}
                className="px-2.5 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white"
              >
                <option>Vitrified Tiles</option>
                <option>Granite</option>
                <option>Marble</option>
                <option>Wooden Laminate</option>
              </select>
            </div>
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Concrete (₹/m³)</span>
              <input
                type="number"
                value={m.concreteRate}
                onChange={(e) => setMat({ concreteRate: Math.max(2000, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Flooring (₹/sq.ft)</span>
              <input
                type="number"
                value={m.tilesRate}
                onChange={(e) => setMat({ tilesRate: Math.max(20, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
          </div>

          {/* Finishes, Electrical & Plumbing */}
          <div className="glow-surface rounded-xl p-4 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Paint, MEP &amp; Labour</h3>
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Electrical (₹/sq.ft)</span>
              <input
                type="number"
                value={m.electricalRate}
                onChange={(e) => setMat({ electricalRate: Math.max(20, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Plumbing (₹/sq.ft)</span>
              <input
                type="number"
                value={m.plumbingRate}
                onChange={(e) => setMat({ plumbingRate: Math.max(20, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[#94A9BF]">
              <span>Labour (₹/sq.ft)</span>
              <input
                type="number"
                value={m.labourRate}
                onChange={(e) => setMat({ labourRate: Math.max(100, Number(e.target.value) || 0) })}
                className="w-24 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-right"
              />
            </label>
          </div>
        </div>

        {/* AI Material Explainer */}
        <div className="mt-5 rounded-xl border border-cyan-500/20 bg-[#0B1424]/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#94A9BF]">
              Need help understanding these choices? Ask YANTRIK AI to explain trade-offs in plain English.
            </p>
            <button
              type="button"
              onClick={askMaterialAI}
              disabled={loadingAdvice}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087BFF]/25 border border-[#21D4FD]/50 hover:bg-[#087BFF]/40 text-xs text-[#8CEBFF] font-semibold"
            >
              {loadingAdvice ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Explain My Material Choices</span>
            </button>
          </div>
          {aiAdvice && (
            <div className="yantrik-md text-xs pt-2 border-t border-slate-800">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiAdvice}</ReactMarkdown>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: PERSONALIZED AI CONSTRUCTION PLANNING */}
      <section id="planning" className="scroll-mt-24 py-14 sm:py-16 border-t border-cyan-500/15">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#21D4FD] uppercase mb-2">
              Step 03 — Personalized Construction Schedule
            </p>
            <h2 className="font-hero text-2xl sm:text-4xl font-bold text-[#F4FAFF] tracking-wide">
              AI CONSTRUCTION PLANNING
            </h2>
            <p className="text-sm text-[#94A9BF] mt-2 max-w-2xl">
              Dynamically calculated 14-stage timeline based on your {config.builtUpAreaSqft.toLocaleString('en-IN')} sq. ft., {config.floors}-floor, {config.materials.brickType} build. Preliminary planning estimates only.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRegeneratePlan}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-[#21D4FD]/50 text-xs text-slate-200"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Recalculate from Inputs</span>
            </button>
            <button
              type="button"
              onClick={askScheduleAI}
              disabled={loadingSchedAI}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087BFF]/25 border border-[#21D4FD]/50 hover:bg-[#087BFF]/40 text-xs text-[#8CEBFF] font-semibold"
            >
              {loadingSchedAI ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>AI Schedule Check</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="glow-surface rounded-xl p-4">
            <p className="font-mono text-xs text-[#94A9BF]">Total Estimated Duration</p>
            <p className="font-hero text-2xl font-bold text-[#21D4FD] mt-1 tabular-nums">{totalDays} Days</p>
            <p className="text-[11px] font-mono text-[#94A9BF]">~{(totalDays / 30).toFixed(1)} Months</p>
          </div>
          <div className="glow-surface rounded-xl p-4">
            <p className="font-mono text-xs text-[#94A9BF]">Expected Start Date</p>
            <p className="font-mono text-xl font-bold text-[#F4FAFF] mt-1">{config.startDate}</p>
          </div>
          <div className="glow-surface rounded-xl p-4">
            <p className="font-mono text-xs text-[#94A9BF]">Estimated Completion</p>
            <p className="font-mono text-xl font-bold text-[#39D98A] mt-1">{finalEndDate}</p>
          </div>
        </div>

        {/* Visual Gantt Timeline Bar + Editable Table */}
        <div className="glow-surface rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#050A14] text-[#8CEBFF] font-mono border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-3">Duration (d)</th>
                  <th className="py-3 px-3">Timeline</th>
                  <th className="py-3 px-3 hidden md:table-cell">Materials &amp; Labour</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {visibleStages.map((stage, idx) => {
                  const daysBefore = stages.slice(0, idx).reduce((s, x) => s + x.durationDays, 0);
                  const leftPct = (daysBefore / Math.max(1, totalDays)) * 100;
                  const widthPct = Math.max(3, (stage.durationDays / Math.max(1, totalDays)) * 100);
                  return (
                    <tr key={stage.id} className="hover:bg-[#0B1424]/70">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-white">{idx + 1}. {stage.name}</p>
                        <p className="text-[10px] text-[#94A9BF] font-mono">Dep: {stage.dependency}</p>
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="number"
                          min={1}
                          max={180}
                          value={stage.durationDays}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value) || 1);
                            const next = stages.map((s) => (s.id === stage.id ? { ...s, durationDays: val } : s));
                            onStagesChange(next);
                          }}
                          className="w-16 px-2 py-1 rounded bg-[#050A14] border border-slate-700 font-mono text-white text-center"
                        />
                      </td>
                      <td className="py-3 px-3 min-w-[180px]">
                        <div className="h-2.5 w-full bg-[#050A14] rounded-full overflow-hidden relative">
                          <div
                            className="absolute inset-y-0 rounded-full bg-gradient-to-r from-[#087BFF] to-[#21D4FD]"
                            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          />
                        </div>
                        <p className="text-[10px] font-mono text-[#94A9BF] mt-1">
                          {stage.startDate} → {stage.endDate}
                        </p>
                      </td>
                      <td className="py-3 px-3 hidden md:table-cell text-[#94A9BF]">
                        <p className="text-slate-200">{stage.materials}</p>
                        <p className="text-[10px]">{stage.labour}</p>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={stage.status}
                          onChange={(e) =>
                            onStagesChange(
                              stages.map((s) =>
                                s.id === stage.id ? { ...s, status: e.target.value as CustomPlanStage['status'] } : s
                              )
                            )
                          }
                          className="px-2 py-1 rounded bg-[#050A14] border border-slate-700 text-[11px] text-[#8CEBFF]"
                        >
                          <option>Not Started</option>
                          <option>In Progress</option>
                          <option>Delayed</option>
                          <option>Completed</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3 border-t border-slate-800/80 flex items-center justify-between bg-[#050A14]/60">
            <span className="text-[11px] text-[#94A9BF]">
              Showing {visibleStages.length} of {stages.length} personalized construction stages
            </span>
            <button
              type="button"
              onClick={() => setExpandAllStages((v) => !v)}
              className="inline-flex items-center gap-1 text-xs text-[#21D4FD] hover:text-white font-semibold"
            >
              {expandAllStages ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              <span>{expandAllStages ? 'Show Summary' : `Expand All ${stages.length} Stages`}</span>
            </button>
          </div>
        </div>

        {aiScheduleNote && (
          <div className="mt-4 glow-surface rounded-xl p-4 yantrik-md text-xs">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiScheduleNote}</ReactMarkdown>
          </div>
        )}
      </section>
    </>
  );
};
