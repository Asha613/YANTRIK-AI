import React from 'react';
import { Download, FileSpreadsheet, Info } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CustomPlanStage, UserProjectConfig } from '../../types/yantrik';
import { calculateFullProjectCost } from '../../lib/projectPlanEngine';
import { getBuildingSpec } from '../../lib/neonArchitectureEngine';
import { formatCompactINR, formatINR } from '../../lib/calculations';
import { exportTableToExcel, exportTableToPDF } from '../../lib/exporters';

export const CostSummarySection: React.FC<{
  config: UserProjectConfig;
  stages: CustomPlanStage[];
  onContingencyChange: (pct: number) => void;
  onExportToast: (title: string, msg: string) => void;
}> = ({ config, stages, onContingencyChange, onExportToast }) => {
  const cost = calculateFullProjectCost(config);
  const spec = getBuildingSpec(config.modelId);
  const totalDays = stages.reduce((s, x) => s + x.durationDays, 0);
  const endDate = stages[stages.length - 1]?.endDate || config.startDate;

  const breakdownRows = [
    { label: 'Core Building Materials (Cement, Steel, Bricks, Sand, Concrete, Tiles, Paint)', amount: cost.materialTotal },
    { label: 'Electrical Materials & Wiring', amount: cost.electricalCost },
    { label: 'Plumbing & Sanitary Works', amount: cost.plumbingCost },
    { label: 'Skilled & Unskilled Labour', amount: cost.labourCost },
    { label: 'Interior Design Package (' + config.interior.selectedRooms.length + ' rooms, ' + config.interior.style + ')', amount: cost.interiorCost },
    { label: 'Equipment, Scaffolding & Logistics', amount: cost.otherExpenses },
    { label: `Contingency Buffer (${config.materials.contingencyPct}%)`, amount: cost.contingencyCost },
  ];

  const handleGenerateCompletePDF = () => {
    exportTableToPDF(
      `YANTRIK_Project_Plan_${config.name.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 28)}`,
      'Complete AI Project Plan & Cost Summary',
      `${spec.name} · ${config.builtUpAreaSqft.toLocaleString('en-IN')} sq ft · ${config.floors} Floor(s)`,
      `Project: ${config.name} (${config.location}). Estimated Total: ${formatINR(cost.grandTotal)} (${formatINR(cost.costPerSqft)}/sq ft). Expected duration: ${totalDays} days (${config.startDate} to ${endDate}). Material selection: ${config.materials.cementBrand}, ${config.materials.steelGrade}, ${config.materials.brickType}, ${config.materials.concreteGrade}, ${config.materials.flooringType}. Interior style: ${config.interior.style}.`,
      ['Cost Category / Item', 'Estimated Amount (INR)'],
      [
        ...breakdownRows.map((r) => [r.label, formatINR(r.amount)]),
        ['TOTAL ESTIMATED PROJECT COST', formatINR(cost.grandTotal)],
        ['Low-Budget Scenario', formatINR(cost.scenarios[0].total)],
        ['Standard Scenario', formatINR(cost.scenarios[1].total)],
        ['Premium Scenario', formatINR(cost.scenarios[2].total)],
        ...stages.slice(0, 14).map((st, i) => [`Stage ${i + 1}: ${st.name}`, `${st.durationDays} days (${st.startDate} to ${st.endDate})`]),
      ],
      'Preliminary planning estimate based on user-editable rates and assumptions — NOT live market pricing, NOT a construction-ready drawing, and NOT engineer-certified. Always consult a licensed structural engineer and local contractor.'
    );
    onExportToast('Project Plan Downloaded', 'Complete PDF project summary saved to your device.');
  };

  const handleExportExcel = () => {
    exportTableToExcel(
      `YANTRIK_BOQ_Plan_${config.name.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 24)}`,
      'Cost & Schedule',
      [
        ...breakdownRows.map((r) => ({ Section: 'Cost Breakdown', Item: r.label, AmountINR: r.amount, Details: '' })),
        { Section: 'Summary', Item: 'GRAND TOTAL', AmountINR: cost.grandTotal, Details: `${totalDays} days` },
        ...stages.map((s) => ({
          Section: 'Schedule',
          Item: s.name,
          AmountINR: s.durationDays,
          Details: `${s.startDate} to ${s.endDate} | ${s.materials}`,
        })),
      ]
    );
    onExportToast('Excel Exported', 'Editable cost & timeline workbook saved.');
  };

  return (
    <section id="cost-summary" className="scroll-mt-24 py-14 sm:py-16 border-t border-cyan-500/15">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#21D4FD] uppercase mb-2">
            Step 05 — Financial Summary &amp; Deliverables
          </p>
          <h2 className="font-hero text-2xl sm:text-4xl font-bold text-[#F4FAFF] tracking-wide">
            FINAL COST &amp; TIMELINE SUMMARY
          </h2>
          <p className="text-sm text-[#94A9BF] mt-2 max-w-2xl">
            All figures are calculated in INR from your customized selections above. Indicative planning estimates only.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 hover:border-[#21D4FD]/60 text-xs font-semibold text-slate-200 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#39D98A]" />
            <span>Export Excel</span>
          </button>
          <button
            type="button"
            onClick={handleGenerateCompletePDF}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#21D4FD] text-[#050A14] font-display font-bold text-xs hover:brightness-110 transition-all shadow-[0_0_24px_rgba(33,212,253,0.28)]"
          >
            <Download className="w-4 h-4" />
            <span>GENERATE MY COMPLETE PROJECT PLAN</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glow-surface rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <p className="font-mono text-xs text-[#21D4FD]">{spec.name} · {config.location}</p>
              <h3 className="font-display text-xl font-bold text-white mt-0.5">{config.name}</h3>
              <p className="text-xs text-[#94A9BF] mt-0.5">
                Plot {config.plotAreaSqft.toLocaleString('en-IN')} sq ft · Built-up {config.builtUpAreaSqft.toLocaleString('en-IN')} sq ft · {config.floors} floor(s) · {totalDays} days
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[11px] text-[#94A9BF]">Estimated Total (INR)</p>
              <p className="font-hero text-2xl sm:text-3xl font-bold text-[#21D4FD] tabular-nums">
                {formatCompactINR(cost.grandTotal)}
              </p>
              <p className="font-mono text-[11px] text-[#8CEBFF]">{formatINR(cost.costPerSqft)} / sq. ft.</p>
            </div>
          </div>

          <div className="divide-y divide-slate-800/80 text-xs sm:text-sm">
            {breakdownRows.map((row) => (
              <div key={row.label} className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-300">{row.label}</span>
                <span className="font-mono text-white font-medium shrink-0 tabular-nums">{formatINR(row.amount)}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-800">
            <label className="text-xs text-[#94A9BF] flex items-center gap-3">
              <span>Contingency Buffer: <strong className="font-mono text-[#21D4FD]">{config.materials.contingencyPct}%</strong></span>
              <input
                type="range"
                min={0}
                max={20}
                value={config.materials.contingencyPct}
                onChange={(e) => onContingencyChange(Number(e.target.value))}
                className="w-28 accent-[#21D4FD]"
              />
            </label>
            <span className="font-mono text-xs text-[#39D98A]">Est. Finish: {endDate}</span>
          </div>
        </div>

        {/* Budget Scenarios Chart */}
        <div className="lg:col-span-5 space-y-5">
          <div className="glow-surface rounded-2xl p-6">
            <h3 className="font-display text-base font-semibold text-white mb-1">
              Budget Scenarios Comparison (INR)
            </h3>
            <p className="text-xs text-[#94A9BF] mb-4">
              Compare Low-Budget, Standard, and Premium execution options for your exact project size.
            </p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cost.scenarios}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="label" stroke="#94A9BF" fontSize={12} />
                  <YAxis stroke="#94A9BF" fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0B1424', borderColor: '#21D4FD', fontSize: 12 }}
                    formatter={(val) => formatINR(Number(val))}
                  />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                    <Cell fill="#39D98A" />
                    <Cell fill="#21D4FD" />
                    <Cell fill="#8b5cf6" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 text-center">
              {cost.scenarios.map((sc) => (
                <div key={sc.label} className="rounded-lg bg-[#050A14] border border-slate-800 p-2.5">
                  <p className="text-[10px] font-mono text-[#94A9BF]">{sc.label}</p>
                  <p className="font-mono text-xs font-bold text-white mt-0.5">{formatCompactINR(sc.total)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#FFB547]/30 bg-[#FFB547]/10 p-4 flex items-start gap-2.5 text-xs text-[#FFE2B2] leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              <strong>Important disclaimer:</strong> Foundation/structural allowance ({formatCompactINR(cost.foundationStructuralCost)} included above), material quantities, and durations are indicative planning estimates—not engineer-certified drawings or live market quotes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
