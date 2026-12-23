import React from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Download, FileSpreadsheet } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CustomPlanStage, IndexPageId, UserProjectConfig } from '../../types/yantrik';
import { calculateFullProjectCost, recalculateStageDates } from '../../lib/projectPlanEngine';
import { formatCompactINR, formatINR } from '../../lib/calculations';
import { exportTableToExcel, exportTableToPDF } from '../../lib/exporters';

export const CostEstimationPage: React.FC<{
  config: UserProjectConfig;
  onChange: (next: UserProjectConfig) => void;
  onNavigate: (page: IndexPageId) => void;
  onToast: (title: string, msg: string) => void;
}> = ({ config, onChange, onNavigate, onToast }) => {
  const cost = calculateFullProjectCost(config);

  const lineItems = [
    { item: `Cement (${config.materials.cementBrand})`, qty: `${cost.cementQty} bags`, rate: config.materials.cementRate, amount: cost.cementCost, field: 'cementRate' as const },
    { item: `TMT Steel (${config.materials.steelGrade})`, qty: `${cost.steelQty} kg`, rate: config.materials.steelRate, amount: cost.steelCost, field: 'steelRate' as const },
    { item: `Sand (${config.materials.sandType})`, qty: `${cost.sandQty} cft`, rate: config.materials.sandRate, amount: cost.sandCost, field: 'sandRate' as const },
    { item: 'Aggregate (20mm/12mm)', qty: `${cost.aggregateQty} cft`, rate: config.materials.aggregateRate, amount: cost.aggregateCost, field: 'aggregateRate' as const },
    { item: `Blocks / Bricks (${config.materials.brickType})`, qty: `${cost.brickQty} units`, rate: config.materials.brickRate, amount: cost.brickCost, field: 'brickRate' as const },
    { item: `RMC Concrete (${config.materials.concreteGrade})`, qty: `${cost.concreteQty} cu.m`, rate: config.materials.concreteRate, amount: cost.concreteCost, field: 'concreteRate' as const },
    { item: `Flooring & Tiles (${config.materials.flooringType})`, qty: `${cost.tilesQty} sq ft`, rate: config.materials.tilesRate, amount: cost.tilesCost, field: 'tilesRate' as const },
    { item: `Paint & Primer (${config.materials.paintTier})`, qty: `${cost.paintQty} L`, rate: config.materials.paintRate, amount: cost.paintCost, field: 'paintRate' as const },
    { item: 'Electrical Rough-in & Fixtures', qty: `${config.builtUpAreaSqft} sq ft`, rate: config.materials.electricalRate, amount: cost.electricalCost, field: 'electricalRate' as const },
    { item: 'Plumbing & Sanitary', qty: `${config.builtUpAreaSqft} sq ft`, rate: config.materials.plumbingRate, amount: cost.plumbingCost, field: 'plumbingRate' as const },
    { item: 'Labour & Mason Workforce', qty: `${config.builtUpAreaSqft} sq ft`, rate: config.materials.labourRate, amount: cost.labourCost, field: 'labourRate' as const },
  ];

  const handlePDF = () => {
    exportTableToPDF(
      `${config.name.replace(/\s+/g, '_')}_Cost_Plan.pdf`,
      config.name,
      `${config.builtUpAreaSqft} sq ft · ${config.floors} Floor(s) · ${config.quality}`,
      `Grand Total Estimate: ${formatINR(cost.grandTotal)} (${formatINR(cost.costPerSqft)}/sq ft), including ${formatINR(cost.interiorCost)} interior allowance and ${config.materials.contingencyPct}% contingency.`,
      ['Item', 'Quantity', 'Rate (INR)', 'Amount (INR)'],
      [
        ...lineItems.map((r) => [r.item, r.qty, formatINR(r.rate), formatINR(r.amount)]),
        ['Equipment & Transport', `${config.builtUpAreaSqft} sq ft`, '—', formatINR(cost.otherExpenses)],
        ['Interior Design Package', `${config.interior.selectedRooms.length} room(s)`, config.interior.style, formatINR(cost.interiorCost)],
        [`Contingency (${config.materials.contingencyPct}%)`, 'Buffer', '—', formatINR(cost.contingencyCost)],
        ['GRAND TOTAL', '—', `${formatINR(cost.costPerSqft)}/sf`, formatINR(cost.grandTotal)],
      ],
      'Indicative DEMO planning rates only. Always obtain verified local contractor and supplier quotations before execution.'
    );
    onToast('PDF Exported', 'Your INR cost estimation report has been downloaded.');
  };

  const handleExcel = () => {
    exportTableToExcel(
      `${config.name.replace(/\s+/g, '_')}_BOQ.xlsx`,
      'Cost Estimate',
      [
        ...lineItems.map((r) => ({ Item: r.item, Quantity: r.qty, RateINR: r.rate, AmountINR: r.amount })),
        { Item: 'Equipment & Transport', Quantity: `${config.builtUpAreaSqft} sq ft`, RateINR: 0, AmountINR: cost.otherExpenses },
        { Item: 'Interior Package', Quantity: `${config.interior.selectedRooms.length} room(s)`, RateINR: 0, AmountINR: cost.interiorCost },
        { Item: `Contingency (${config.materials.contingencyPct}%)`, Quantity: 'Buffer', RateINR: 0, AmountINR: cost.contingencyCost },
        { Item: 'GRAND TOTAL', Quantity: '', RateINR: cost.costPerSqft, AmountINR: cost.grandTotal },
      ]
    );
    onToast('Excel Exported', 'Your BOQ spreadsheet has been downloaded.');
  };

  const delta = config.desiredBudget - cost.grandTotal;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 07 · Budget &amp; BOQ</p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            INR Cost Estimation
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
            Editable unit rates synchronized with your materials and selected interior rooms. Indicative DEMO rates — not live market quotes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePDF}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#087BFF]/35 text-xs font-bold text-[#087BFF] hover:bg-sky-50"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExcel}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white text-xs font-bold shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="lightning-card rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-[#55749B]">Grand Total</p>
          <p className="font-hero text-2xl font-bold text-[#0B2545] mt-1">{formatCompactINR(cost.grandTotal)}</p>
        </div>
        <div className="lightning-card rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-[#55749B]">Cost Per Sq Ft</p>
          <p className="font-hero text-2xl font-bold text-[#087BFF] mt-1">{formatINR(cost.costPerSqft)}</p>
        </div>
        <div className="lightning-card rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-[#55749B]">Interior Package</p>
          <p className="font-hero text-2xl font-bold text-[#635BFF] mt-1">{formatCompactINR(cost.interiorCost)}</p>
        </div>
        <div className="lightning-card rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-[#55749B]">Budget Variance</p>
          <p className={`font-hero text-xl font-bold mt-1.5 ${delta >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
            {delta >= 0 ? `+${formatCompactINR(delta)} Left` : `${formatCompactINR(delta)} Over`}
          </p>
        </div>
      </div>

      {/* Scenario Chart + Contingency */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 lightning-card rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[#0B2545]">Budget Scenarios Comparison (INR)</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cost.scenarios}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cdeaff" />
                <XAxis dataKey="label" stroke="#36567D" fontSize={12} />
                <YAxis stroke="#36567D" fontSize={11} tickFormatter={(v) => formatCompactINR(Number(v))} width={78} />
                <Tooltip formatter={(v) => formatINR(Number(v))} contentStyle={{ borderRadius: 12, borderColor: '#087BFF' }} />
                <Bar dataKey="total" fill="#087BFF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 lightning-card rounded-2xl p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-[#0B2545]">Cost Summary &amp; Contingency</h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-sky-100">
              <span className="text-[#36567D]">Core Materials</span>
              <span className="font-mono font-bold text-[#0B2545]">{formatINR(cost.materialTotal)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-sky-100">
              <span className="text-[#36567D]">MEP (Electrical + Plumbing)</span>
              <span className="font-mono font-bold text-[#0B2545]">{formatINR(cost.electricalCost + cost.plumbingCost)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-sky-100">
              <span className="text-[#36567D]">Labour Workforce</span>
              <span className="font-mono font-bold text-[#0B2545]">{formatINR(cost.labourCost)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-sky-100">
              <span className="text-[#36567D]">Equipment &amp; Transport</span>
              <span className="font-mono font-bold text-[#0B2545]">{formatINR(cost.otherExpenses)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-sky-100">
              <span className="text-[#36567D]">Interior Design ({config.interior.selectedRooms.length} rooms)</span>
              <span className="font-mono font-bold text-[#635BFF]">{formatINR(cost.interiorCost)}</span>
            </div>
            <div className="pt-2">
              <div className="flex justify-between text-[11px] font-mono text-[#36567D] mb-1">
                <span>Contingency Buffer</span>
                <span className="text-[#087BFF] font-bold">{config.materials.contingencyPct}% ({formatINR(cost.contingencyCost)})</span>
              </div>
              <input
                type="range"
                min={0}
                max={25}
                value={config.materials.contingencyPct}
                onChange={(e) => onChange({ ...config, materials: { ...config.materials, contingencyPct: Number(e.target.value) } })}
                className="w-full accent-[#087BFF]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Editable BOQ Table */}
      <div className="lightning-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sky-100/80 text-[#0B2545] font-mono uppercase text-[10px] border-b border-sky-200">
              <tr>
                <th className="py-3 px-4">Item / Specification</th>
                <th className="py-3 px-4">Estimated Qty</th>
                <th className="py-3 px-4">Unit Rate (₹ Editable)</th>
                <th className="py-3 px-4 text-right">Line Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {lineItems.map((row) => (
                <tr key={row.item} className="hover:bg-sky-50/60">
                  <td className="py-2.5 px-4 font-medium text-[#0B2545]">{row.item}</td>
                  <td className="py-2.5 px-4 font-mono text-[#36567D]">{row.qty}</td>
                  <td className="py-2.5 px-4">
                    <input
                      type="number"
                      min={0}
                      value={row.rate}
                      onChange={(e) => onChange({ ...config, materials: { ...config.materials, [row.field]: Math.max(0, Number(e.target.value)) } })}
                      className="w-28 px-2.5 py-1 rounded-lg bg-white border border-sky-200 font-mono text-[#0B2545]"
                    />
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-right text-[#0B2545]">{formatINR(row.amount)}</td>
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
          onClick={() => onNavigate('interior')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#36567D] hover:text-[#0B2545]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous: Interior Design</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('timeline')}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm"
        >
          <span>Next: Project Timeline</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const TimelinePage: React.FC<{
  config: UserProjectConfig;
  stages: CustomPlanStage[];
  onStagesChange: (next: CustomPlanStage[]) => void;
  onNavigate: (page: IndexPageId) => void;
}> = ({ config, stages, onStagesChange, onNavigate }) => {
  const totalDays = Math.max(1, stages.reduce((sum, s) => sum + s.durationDays, 0));
  const completedCount = stages.filter((s) => s.status === 'Completed').length;
  const pct = Math.round((completedCount / Math.max(1, stages.length)) * 100);
  const endDate = stages[stages.length - 1]?.endDate || config.startDate;

  let offset = 0;

  const updateStage = (idx: number, patch: Partial<CustomPlanStage>) => {
    const next = stages.map((st, i) => (i === idx ? { ...st, ...patch } : st));
    onStagesChange(patch.durationDays !== undefined ? recalculateStageDates(next, config.startDate) : next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 08 · Visual Gantt Schedule</p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            Project Timeline
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
            Track milestones, adjust stage durations, and watch the projected completion date update automatically.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-sky-200 text-xs font-mono text-[#0B2545]">
          <CalendarDays className="w-4 h-4 text-[#087BFF]" />
          <span>{config.startDate} → {endDate}</span>
        </div>
      </div>

      {/* Progress Tracker */}
      <div className="lightning-card rounded-2xl p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-[#36567D] uppercase">Overall Completion ({completedCount}/{stages.length} stages)</span>
          <span className="text-[#087BFF] font-bold">{pct}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-sky-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#087BFF] via-[#00B8F4] to-[#635BFF] transition-all duration-300"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
      </div>

      {/* Interactive Gantt Chart */}
      <div className="lightning-card rounded-2xl p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-[#0B2545]">Interactive Gantt Timeline ({totalDays} Days Total)</h2>
        <div className="space-y-2.5 overflow-x-auto pb-1">
          {stages.map((st, idx) => {
            const leftPct = (offset / totalDays) * 100;
            const widthPct = Math.max(2.5, (st.durationDays / totalDays) * 100);
            offset += st.durationDays;

            const barColor =
              st.status === 'Completed'
                ? 'bg-emerald-500'
                : st.status === 'Delayed'
                  ? 'bg-rose-500'
                  : st.status === 'In Progress'
                    ? 'bg-gradient-to-r from-[#087BFF] to-[#21D4FD]'
                    : 'bg-sky-300';

            return (
              <div key={st.id} className="min-w-[680px] grid grid-cols-12 gap-3 items-center text-xs">
                <div className="col-span-3 truncate font-medium text-[#0B2545]">
                  <span className="font-mono text-[10px] text-[#087BFF] mr-1.5">{String(idx + 1).padStart(2, '0')}</span>
                  {st.name}
                </div>
                <div className="col-span-5 relative h-6 rounded-lg bg-sky-100/80 overflow-hidden">
                  <div
                    className={`absolute top-1 bottom-1 rounded-md ${barColor} transition-all`}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    title={`${st.startDate} to ${st.endDate}`}
                  />
                </div>
                <div className="col-span-2 flex items-center gap-1">
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={st.durationDays}
                    onChange={(e) => updateStage(idx, { durationDays: Math.max(1, Number(e.target.value)) })}
                    className="w-14 px-2 py-1 rounded-lg bg-white border border-sky-200 font-mono text-[11px] text-[#0B2545]"
                  />
                  <span className="text-[10px] font-mono text-[#55749B]">days</span>
                </div>
                <div className="col-span-2">
                  <select
                    value={st.status}
                    onChange={(e) => updateStage(idx, { status: e.target.value as CustomPlanStage['status'] })}
                    className="w-full px-2 py-1 rounded-lg bg-white border border-sky-200 text-[11px] text-[#0B2545]"
                  >
                    <option>Not Started</option>
                    <option>In Progress</option>
                    <option>Delayed</option>
                    <option>Completed</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-sky-200">
        <button
          type="button"
          onClick={() => onNavigate('cost')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#36567D] hover:text-[#0B2545]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous: Cost Estimation</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('portfolio')}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm"
        >
          <span>Explore Our Projects</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
