import React, { useMemo, useState } from 'react';
import { Download, AlertCircle } from 'lucide-react';
import { ModuleHeader } from '../ui/MotionPrimitives';
import { calculatePropertyAssessment, formatINR } from '../../lib/calculations';
import { QualityLevel } from '../../types/yantrik';
import { exportTableToPDF } from '../../lib/exporters';
import { useWorkspace } from '../../context/WorkspaceContext';

export const PropertyModule: React.FC = () => {
  const { addReportRecord, pushToast } = useWorkspace();
  const [location, setLocation] = useState('Hyderabad, Telangana');
  const [propertyType, setPropertyType] = useState('Independent House / Villa');
  const [locationTier, setLocationTier] = useState<'Metro Prime' | 'Tier-1 Urban' | 'Tier-2 City' | 'Suburban / Town'>('Tier-1 Urban');
  const [plotAreaSqft, setPlotAreaSqft] = useState(1800);
  const [builtUpAreaSqft, setBuiltUpAreaSqft] = useState(2600);
  const [floors, setFloors] = useState(2);
  const [ageYears, setAgeYears] = useState(8);
  const [quality, setQuality] = useState<QualityLevel>('Standard');
  const [condition, setCondition] = useState<'Excellent' | 'Good' | 'Average' | 'Needs Repair'>('Good');
  const [amenitiesCount, setAmenitiesCount] = useState(3);

  const result = useMemo(
    () =>
      calculatePropertyAssessment({
        plotAreaSqft,
        builtUpAreaSqft,
        floors,
        ageYears,
        quality,
        condition,
        locationTier,
        amenitiesCount,
      }),
    [plotAreaSqft, builtUpAreaSqft, floors, ageYears, quality, condition, locationTier, amenitiesCount]
  );

  const handleExport = async () => {
    exportTableToPDF(
      `YANTRIK_Property_Assessment_${location.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 20)}`,
      'Indicative Property Assessment',
      `${propertyType} · ${location}`,
      `Indicative combined assessment: ${formatINR(result.indicativeTotalValue)}. This calculation is strictly for preliminary planning and is NOT a certified bank or legal valuation.`,
      ['Component', 'Assumption / Basis', 'Indicative Value (INR)'],
      [
        ['Plot Land Value', `${plotAreaSqft} sq. ft. × ₹${result.landRate}/sq. ft. (${locationTier})`, formatINR(result.indicativeLandValue)],
        ['Replacement Construction Cost', `${builtUpAreaSqft} sq. ft. × ₹${result.constrRate}/sq. ft. (${quality})`, formatINR(result.replacementConstructionCost)],
        ['Building Depreciation', `Straight-line over 60-yr life (${ageYears} yrs = ${result.depreciationPct}%)`, `-${result.depreciationPct}%`],
        ['Depreciated Building Value', `Adjusted for ${condition} condition`, formatINR(result.depreciatedBuildingValue)],
        ['Amenities Allowance', `${amenitiesCount} major amenities × ₹1,75,000`, formatINR(result.amenitiesValue)],
        ['Indicative Total', 'Land + Depreciated Structure + Amenities', formatINR(result.indicativeTotalValue)],
      ],
      'Not a certified valuation. Actual market price depends on title clarity, exact road width, local guideline values, demand, and licensed valuer inspection.'
    );
    await addReportRecord({
      projectId: 'general',
      reportType: 'Property Assessment',
      title: `${propertyType} — ${location}`,
      format: 'PDF',
      summary: `Indicative total ${formatINR(result.indicativeTotalValue)} (not certified valuation).`,
    });
    pushToast('Report Saved', 'Property assessment PDF downloaded.', 'success');
  };

  return (
    <div>
      <ModuleHeader
        title="Property Intelligence"
        description="Estimate indicative land value, replacement construction cost, and age-based depreciation using transparent assumptions."
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        }
      />

      <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-100/90">
          Important notice: This output is an illustrative, rule-based cost assessment for planning only. It is NOT a certified property valuation, government guideline value, or bank appraisal.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glow-surface rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">Property Inputs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs text-slate-400">Location</span>
              <input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white" />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Property Type</span>
              <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white">
                <option>Independent House / Villa</option>
                <option>Apartment Building</option>
                <option>Commercial Complex</option>
                <option>Industrial Shed</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">City / Market Tier (Illustrative Rate)</span>
              <select value={locationTier} onChange={(e) => setLocationTier(e.target.value as typeof locationTier)} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white">
                <option>Metro Prime</option>
                <option>Tier-1 Urban</option>
                <option>Tier-2 City</option>
                <option>Suburban / Town</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Plot Area (sq. ft.)</span>
              <input type="number" min={100} value={plotAreaSqft} onChange={(e) => setPlotAreaSqft(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Built-up Area (sq. ft.)</span>
              <input type="number" min={100} value={builtUpAreaSqft} onChange={(e) => setBuiltUpAreaSqft(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Floors</span>
              <input type="number" min={1} max={100} value={floors} onChange={(e) => setFloors(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Building Age (Years)</span>
              <input type="number" min={0} max={100} value={ageYears} onChange={(e) => setAgeYears(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Construction Quality</span>
              <select value={quality} onChange={(e) => setQuality(e.target.value as QualityLevel)} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white">
                <option>Basic</option><option>Standard</option><option>Premium</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Property Condition</span>
              <select value={condition} onChange={(e) => setCondition(e.target.value as typeof condition)} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white">
                <option>Excellent</option><option>Good</option><option>Average</option><option>Needs Repair</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Major Amenities (lift, solar, CCTV, parking)</span>
              <input type="number" min={0} max={15} value={amenitiesCount} onChange={(e) => setAmenitiesCount(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 glow-surface rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs text-cyan-300">Indicative Combined Assessment</p>
            <p className="font-display text-4xl font-bold text-white tabular-nums mt-1">
              {formatINR(result.indicativeTotalValue)}
            </p>
            <p className="text-xs text-slate-400 mt-1">Not a certified market valuation</p>
          </div>

          <div className="divide-y divide-slate-800/80 text-sm">
            {[
              ['Estimated Land Value', formatINR(result.indicativeLandValue), `₹${result.landRate}/sq. ft. (${locationTier})`],
              ['New Replacement Cost', formatINR(result.replacementConstructionCost), `₹${result.constrRate}/sq. ft. (${quality})`],
              ['Age Depreciation', `${result.depreciationPct}%`, `60-yr assumed life (${ageYears} yrs)`],
              ['Depreciated Building Value', formatINR(result.depreciatedBuildingValue), `Adjusted for ${condition} condition`],
              ['Amenities Allowance', formatINR(result.amenitiesValue), `${amenitiesCount} × ₹1,75,000`],
            ].map(([label, val, note]) => (
              <div key={label} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-slate-200 font-medium">{label}</p>
                  <p className="text-xs text-slate-500">{note}</p>
                </div>
                <span className="font-mono text-cyan-300 tabular-nums font-medium">{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
