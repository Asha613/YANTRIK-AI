import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, Save, RotateCcw } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader } from '../ui/MotionPrimitives';
import {
  DEFAULT_RATES_BY_QUALITY,
  MaterialRateConfig,
  calculateBOQ,
  formatCompactINR,
  formatINR,
} from '../../lib/calculations';
import { QualityLevel } from '../../types/yantrik';
import { exportTableToExcel, exportTableToPDF } from '../../lib/exporters';

export const EstimationModule: React.FC = () => {
  const { projects, estimates, addEstimate, addReportRecord, pushToast } = useWorkspace();

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || 'general');
  const [name, setName] = useState('New Building Estimate');
  const [lengthFt, setLengthFt] = useState(40);
  const [widthFt, setWidthFt] = useState(30);
  const [floors, setFloors] = useState(2);
  const [manualArea, setManualArea] = useState<string>('');
  const [constructionType, setConstructionType] = useState('Residential RCC');
  const [qualityLevel, setQualityLevel] = useState<QualityLevel>('Standard');
  const [rates, setRates] = useState<MaterialRateConfig>(DEFAULT_RATES_BY_QUALITY.Standard);

  const builtUpArea = manualArea.trim()
    ? Math.max(100, Number(manualArea) || 100)
    : Math.max(100, Math.round(lengthFt * widthFt * floors));

  const boqItems = useMemo(
    () => calculateBOQ(builtUpArea, constructionType, rates),
    [builtUpArea, constructionType, rates]
  );

  const grandTotal = useMemo(() => boqItems.reduce((s, item) => s + item.total, 0), [boqItems]);
  const costPerSqft = builtUpArea > 0 ? Math.round(grandTotal / builtUpArea) : 0;

  const categoryTotals = useMemo(() => {
    const map: Record<string, number> = { Material: 0, Labour: 0, Equipment: 0, Logistics: 0 };
    boqItems.forEach((b) => {
      map[b.category] = (map[b.category] || 0) + b.total;
    });
    return Object.entries(map).map(([name, value]) => ({ name, Lakhs: Math.round((value / 100000) * 100) / 100 }));
  }, [boqItems]);

  const handleQualityChange = (q: QualityLevel) => {
    setQualityLevel(q);
    setRates(DEFAULT_RATES_BY_QUALITY[q]);
  };

  const handleSave = async () => {
    await addEstimate({
      projectId: selectedProjectId || 'general',
      name: name.trim() || `${constructionType} (${builtUpArea} sq. ft.)`,
      lengthFt,
      widthFt,
      floors,
      builtUpArea,
      constructionType,
      qualityLevel,
      grandTotal,
      currency: 'INR',
      boqItems,
    });
  };

  const handleExportPDF = async () => {
    exportTableToPDF(
      `YANTRIK_BOQ_${builtUpArea}sqft`,
      'Material & Cost Estimation (BOQ)',
      `${qualityLevel} Quality · ${builtUpArea.toLocaleString('en-IN')} sq. ft. · INR`,
      `Grand Total: ${formatINR(grandTotal)} (Approx. ${formatINR(costPerSqft)}/sq. ft.). Illustrative rates are editable and based on transparent Indian thumb-rule quantities.`,
      ['Item', 'Category', 'Quantity', 'Unit', 'Rate (₹)', 'Total (₹)'],
      boqItems.map((i) => [i.material, i.category, i.quantity.toLocaleString('en-IN'), i.unit, i.unitRate, i.total.toLocaleString('en-IN')]),
      'Estimates are approximate pre-construction quantities excluding land cost, statutory approvals, GST, and site-specific soil/foundation variations.'
    );
    await addReportRecord({
      projectId: selectedProjectId || 'general',
      reportType: 'BOQ Report',
      title: name || 'Material & Cost BOQ',
      format: 'PDF',
      summary: `${builtUpArea} sq. ft. · Total ${formatCompactINR(grandTotal)}.`,
    });
    pushToast('PDF Exported', 'BOQ PDF report downloaded.', 'success');
  };

  const handleExportExcel = async () => {
    exportTableToExcel(
      `YANTRIK_BOQ_${builtUpArea}sqft`,
      'BOQ Estimate',
      boqItems.map((i) => ({
        Material: i.material,
        Category: i.category,
        Quantity: i.quantity,
        Unit: i.unit,
        'Unit Rate (INR)': i.unitRate,
        'Total (INR)': i.total,
        Formula: i.formulaNote,
      }))
    );
    await addReportRecord({
      projectId: selectedProjectId || 'general',
      reportType: 'BOQ Report',
      title: name || 'Material & Cost BOQ',
      format: 'Excel',
      summary: `${builtUpArea} sq. ft. spreadsheet exported.`,
    });
    pushToast('Excel Exported', 'BOQ spreadsheet downloaded.', 'success');
  };

  return (
    <div>
      <ModuleHeader
        title="Material & Cost Estimation (BOQ)"
        description="Calculate approximate construction quantities and costs in INR using transparent formulas and editable illustrative rates. Every calculation updates instantaneously."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-cyan-500/50 text-sm text-slate-200 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Excel</span>
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-cyan-500/50 text-sm text-slate-200 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              <span>Save Estimate</span>
            </button>
          </>
        }
      />

      {/* Inputs + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-7 glow-surface rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">Building Parameters</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs text-slate-400">Estimate Name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Link to Project</span>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="general">Standalone Estimate</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Building Length (ft)</span>
              <input
                type="number"
                min={5}
                value={lengthFt}
                onChange={(e) => { setLengthFt(Number(e.target.value)); setManualArea(''); }}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums focus:border-cyan-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Building Width (ft)</span>
              <input
                type="number"
                min={5}
                value={widthFt}
                onChange={(e) => { setWidthFt(Number(e.target.value)); setManualArea(''); }}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums focus:border-cyan-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Number of Floors</span>
              <input
                type="number"
                min={1}
                max={100}
                value={floors}
                onChange={(e) => { setFloors(Number(e.target.value)); setManualArea(''); }}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums focus:border-cyan-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Override Built-up Area (sq. ft.)</span>
              <input
                type="number"
                placeholder={`Auto: ${lengthFt * widthFt * floors}`}
                value={manualArea}
                onChange={(e) => setManualArea(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums focus:border-cyan-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Construction Type</span>
              <select
                value={constructionType}
                onChange={(e) => setConstructionType(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                <option>Residential RCC</option>
                <option>Commercial RCC</option>
                <option>Industrial Steel/RCC</option>
                <option>Renovation</option>
              </select>
            </label>
            <div>
              <span className="text-xs text-slate-400 block mb-1">Quality Level</span>
              <div className="flex gap-1 p-1 rounded-lg bg-[#050B16] border border-slate-700">
                {(['Basic', 'Standard', 'Premium'] as QualityLevel[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleQualityChange(q)}
                    className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      qualityLevel === q ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 glow-surface rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs text-cyan-300">Illustrative Total Estimate (INR)</p>
            <p className="font-display text-4xl font-bold text-white tabular-nums mt-1">
              {formatINR(grandTotal)}
            </p>
            <p className="text-sm text-slate-400 mt-1 tabular-nums">
              {builtUpArea.toLocaleString('en-IN')} sq. ft. · Approx. {formatINR(costPerSqft)} / sq. ft.
            </p>
          </div>
          <div className="h-44 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryTotals}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} unit="L" />
                <Tooltip contentStyle={{ backgroundColor: '#0A1529', borderColor: '#334155', color: '#f8fafc', fontSize: 12 }} />
                <Bar dataKey="Lakhs" fill="#22D3EE" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Editable Illustrative Rates */}
      <div className="glow-surface rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-white">Editable Illustrative Unit Rates (INR)</h2>
            <p className="text-xs text-slate-400">Adjust local market rates below to immediately update the BOQ.</p>
          </div>
          <button
            type="button"
            onClick={() => setRates(DEFAULT_RATES_BY_QUALITY[qualityLevel])}
            className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset {qualityLevel} Rates</span>
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {([
            ['cementPerBag', 'Cement / bag'],
            ['sandPerCft', 'Sand / cft'],
            ['aggregatePerCft', 'Aggregate / cft'],
            ['steelPerKg', 'Steel / kg'],
            ['brickPerUnit', 'Brick / pc'],
            ['concretePerCum', 'Concrete / m³'],
            ['paintPerLitre', 'Paint / L'],
            ['tilesPerSqft', 'Tiles / sqft'],
            ['electricalPerSqft', 'Electrical / sqft'],
            ['plumbingPerSqft', 'Plumbing / sqft'],
            ['labourPerSqft', 'Labour / sqft'],
            ['equipmentPerSqft', 'Equipment / sqft'],
          ] as [keyof MaterialRateConfig, string][]).map(([key, label]) => (
            <label key={key} className="block">
              <span className="text-[11px] text-slate-400">{label}</span>
              <input
                type="number"
                min={0}
                value={rates[key]}
                onChange={(e) => setRates({ ...rates, [key]: Math.max(0, Number(e.target.value)) })}
                className="mt-1 w-full px-2.5 py-1.5 rounded-md bg-[#050B16] border border-slate-700 text-xs text-white tabular-nums focus:border-cyan-500 focus:outline-none"
              />
            </label>
          ))}
        </div>
      </div>

      {/* BOQ Table */}
      <div className="glow-surface rounded-xl overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">Bill of Quantities (BOQ)</h2>
          <span className="text-xs text-slate-400">Formula-based approximate values</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400">
                <th className="py-3 px-4 font-medium">Item</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium text-right">Quantity</th>
                <th className="py-3 px-4 font-medium">Unit</th>
                <th className="py-3 px-4 font-medium text-right">Rate (₹)</th>
                <th className="py-3 px-4 font-medium text-right">Total (₹)</th>
                <th className="py-3 px-4 font-medium">Transparent Formula</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {boqItems.map((item) => (
                <tr key={item.material} className="hover:bg-slate-800/25 transition-colors">
                  <td className="py-3 px-4 font-medium text-white">{item.material}</td>
                  <td className="py-3 px-4 text-xs text-slate-400">{item.category}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200">
                    {item.quantity.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-400">{item.unit}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200">
                    {item.unitRate.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-cyan-300">
                    {item.total.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-400">{item.formulaNote}</td>
                </tr>
              ))}
              <tr className="bg-[#09162B] font-semibold">
                <td colSpan={5} className="py-3.5 px-4 text-white">Grand Total (Approximate INR)</td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-lime-400 text-base">
                  {formatINR(grandTotal)}
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-400">Excludes land, GST &amp; approvals</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Saved Estimates History */}
      {estimates.length > 0 && (
        <div className="glow-surface rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-white mb-3">Saved Estimates ({estimates.length})</h2>
          <div className="divide-y divide-slate-800/80">
            {estimates.map((e) => (
              <div key={e.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium text-white">{e.name}</p>
                  <p className="text-xs text-slate-400">
                    {e.builtUpArea.toLocaleString('en-IN')} sq. ft. · {e.floors} floor(s) · {e.qualityLevel} · {e.constructionType}
                  </p>
                </div>
                <span className="font-mono font-semibold text-cyan-300 tabular-nums">{formatCompactINR(e.grandTotal)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
