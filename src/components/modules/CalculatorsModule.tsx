import React, { useState } from 'react';
import { ModuleHeader } from '../ui/MotionPrimitives';

type CalcId =
  | 'concrete'
  | 'slab'
  | 'beam'
  | 'column'
  | 'wall'
  | 'plaster'
  | 'paint'
  | 'flooring'
  | 'bricks'
  | 'steel'
  | 'units';

const CALC_LIST: { id: CalcId; label: string }[] = [
  { id: 'concrete', label: 'Concrete Volume' },
  { id: 'slab', label: 'Slab Volume' },
  { id: 'beam', label: 'Beam Volume' },
  { id: 'column', label: 'Column Volume' },
  { id: 'wall', label: 'Wall Area' },
  { id: 'plaster', label: 'Plaster Quantity' },
  { id: 'paint', label: 'Paint Quantity' },
  { id: 'flooring', label: 'Flooring Tiles' },
  { id: 'bricks', label: 'Brick Quantity' },
  { id: 'steel', label: 'Steel Quantity' },
  { id: 'units', label: 'Unit Conversions' },
];

export const CalculatorsModule: React.FC = () => {
  const [active, setActive] = useState<CalcId>('concrete');
  const [a, setA] = useState(10);
  const [b, setB] = useState(10);
  const [c, setC] = useState(0.5);
  const [count, setCount] = useState(1);

  const renderResult = () => {
    switch (active) {
      case 'concrete':
      case 'slab':
      case 'beam':
      case 'column': {
        const wet = a * b * c * count;
        const dry = wet * 1.54;
        const cementBags = (dry * (1 / 5.5)) / 0.035;
        return {
          title: `${active === 'concrete' ? 'Concrete' : active[0].toUpperCase() + active.slice(1)} Wet Volume`,
          primary: `${wet.toFixed(2)} m³`,
          secondary: `Dry volume (×1.54): ${dry.toFixed(2)} m³ · Approx. ${Math.ceil(cementBags)} cement bags (for M20 1:1.5:3)`,
          explanation: 'Wet volume = Length (m) × Width (m) × Depth/Thickness (m) × Count. Dry volume uses the standard 1.54 bulking/shrinkage factor.',
          labels: ['Length (m)', 'Width (m)', 'Thickness / Depth (m)', 'Quantity (nos)'],
        };
      }
      case 'wall': {
        const area = a * b * count;
        return {
          title: 'Total Wall Surface Area',
          primary: `${area.toFixed(2)} sq. ft.`,
          secondary: `Equals ${(area / 10.764).toFixed(2)} m²`,
          explanation: 'Multiplies wall length (ft) × height (ft) × number of walls. Subtract doors and windows manually for openings.',
          labels: ['Length (ft)', 'Height (ft)', 'Unused (keep 1)', 'Number of Walls'],
        };
      }
      case 'plaster': {
        const area = a * b;
        const wetMortar = area * (c / 1000);
        const dryMortar = wetMortar * 1.33;
        const cementBags = (dryMortar * (1 / 5)) / 0.035;
        const sandCum = dryMortar * (4 / 5);
        return {
          title: 'Plaster Mortar Estimate (1:4 mix)',
          primary: `${Math.ceil(cementBags)} bags cement`,
          secondary: `Sand: ${(sandCum * 35.315).toFixed(1)} cu. ft. (${dryMortar.toFixed(2)} m³ dry mortar)`,
          explanation: 'Calculates wall area (m × m) × thickness (mm ÷ 1000) × 1.33 dry factor, assuming standard 1:4 cement-to-sand plaster.',
          labels: ['Wall Length (m)', 'Wall Height (m)', 'Thickness (mm, e.g. 12)', 'Sides (1 or 2)'],
        };
      }
      case 'paint': {
        const area = a * b;
        const litres = (area / 100) * Math.max(1, count);
        return {
          title: 'Paint Coverage Estimate',
          primary: `${Math.ceil(litres)} litres`,
          secondary: `For ${area.toFixed(0)} sq. ft. across ${Math.max(1, count)} coat(s)`,
          explanation: 'Uses a beginner-friendly average coverage of ~100 sq. ft. per litre per coat (varies by brand, primer, and wall texture).',
          labels: ['Wall Length (ft)', 'Wall Height (ft)', 'Allowance (optional)', 'Number of Coats'],
        };
      }
      case 'flooring': {
        const area = a * b;
        const tileArea = Math.max(0.5, c);
        const tiles = Math.ceil((area * 1.1) / tileArea);
        return {
          title: 'Flooring Tiles Needed (incl. 10% wastage)',
          primary: `${tiles} tiles`,
          secondary: `Floor area: ${area.toFixed(0)} sq. ft. (+10% cutting allowance)`,
          explanation: 'Divides room area by one tile area (sq. ft., e.g., 4 sq. ft. for a 2×2 ft tile) and adds 10% for cuts and breakage.',
          labels: ['Room Length (ft)', 'Room Width (ft)', 'Area of 1 Tile (sq. ft.)', 'Number of Rooms'],
        };
      }
      case 'bricks': {
        const volCum = a * b * (c / 1000) * count;
        const bricks = Math.ceil(volCum * 500);
        return {
          title: 'Standard Clay Bricks Estimate',
          primary: `${bricks.toLocaleString('en-IN')} bricks`,
          secondary: `Wall volume: ${volCum.toFixed(2)} m³ (500 bricks / m³ thumb rule)`,
          explanation: 'Uses standard modular brick assumption of roughly 500 bricks per cubic metre of masonry including mortar joints.',
          labels: ['Wall Length (m)', 'Wall Height (m)', 'Wall Thickness (mm)', 'Number of Walls'],
        };
      }
      case 'steel': {
        const kg = a * b;
        return {
          title: 'Thumb-Rule Steel Estimate',
          primary: `${Math.round(kg).toLocaleString('en-IN')} kg`,
          secondary: `${(kg / 1000).toFixed(2)} metric tonnes`,
          explanation: 'Multiplies built-up area (sq. ft.) by typical kg/sq. ft. allowance (3.5–4.5 for residential RCC). Always verify against structural drawings.',
          labels: ['Built-up Area (sq. ft.)', 'Rate (kg / sq. ft., e.g. 4)', 'Unused', 'Multiplier'],
        };
      }
      case 'units': {
        return {
          title: 'Quick Construction Unit Conversion',
          primary: `${(a * 10.764).toFixed(2)} sq. ft.`,
          secondary: `${a} m² = ${(a * 10.764).toFixed(2)} sq. ft. · ${a} m = ${(a * 3.281).toFixed(2)} ft · ${a} m³ = ${(a * 35.315).toFixed(2)} cu. ft.`,
          explanation: 'Enter any number in the first input to instantly convert common area, length, and volume units between Metric and Imperial.',
          labels: ['Value to Convert', 'Unused', 'Unused', 'Unused'],
        };
      }
    }
  };

  const res = renderResult();

  return (
    <div>
      <ModuleHeader
        title="Construction Calculators"
        description="Eleven quick, easy-to-understand calculators for everyday civil engineering measurements and unit conversions."
      />

      <div className="flex flex-wrap gap-1.5 mb-6">
        {CALC_LIST.map((calc) => (
          <button
            key={calc.id}
            type="button"
            onClick={() => {
              setActive(calc.id);
              if (calc.id === 'plaster') { setA(5); setB(3); setC(12); setCount(1); }
              else if (calc.id === 'bricks') { setA(5); setB(3); setC(230); setCount(1); }
              else if (calc.id === 'flooring') { setA(14); setB(12); setC(4); setCount(1); }
              else if (calc.id === 'steel') { setA(2000); setB(4); setC(1); setCount(1); }
              else if (calc.id === 'paint') { setA(40); setB(10); setC(1); setCount(2); }
              else if (calc.id === 'units') { setA(10); setB(1); setC(1); setCount(1); }
              else { setA(5); setB(4); setC(0.15); setCount(1); }
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              active === calc.id ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-[#0A1426] border border-slate-800 text-slate-300 hover:border-cyan-500/40'
            }`}
          >
            {calc.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glow-surface rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">{CALC_LIST.find((x) => x.id === active)?.label}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs text-slate-400">{res.labels[0]}</span>
              <input type="number" step="any" value={a} onChange={(e) => setA(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">{res.labels[1]}</span>
              <input type="number" step="any" value={b} onChange={(e) => setB(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">{res.labels[2]}</span>
              <input type="number" step="any" value={c} onChange={(e) => setC(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">{res.labels[3]}</span>
              <input type="number" step="any" value={count} onChange={(e) => setCount(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
          </div>
        </div>

        <div className="lg:col-span-6 glow-surface rounded-xl p-6 flex flex-col justify-center">
          <p className="text-xs text-cyan-300">{res.title}</p>
          <p className="font-display text-4xl font-bold text-white tabular-nums mt-2">{res.primary}</p>
          <p className="text-sm text-lime-300 mt-2">{res.secondary}</p>
          <p className="text-xs text-slate-400 mt-5 pt-4 border-t border-slate-800/80 leading-relaxed">
            How this works: {res.explanation}
          </p>
        </div>
      </div>
    </div>
  );
};
