import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, Moon, RotateCw, ScanLine, Sun } from 'lucide-react';
import { ArchitecturalViewer3D } from '../ArchitecturalViewer3D';
import { BUILDING_MODEL_SPECS, StructuralComponentFilter } from '../../lib/threeBuildings';
import { BuildingModelId } from '../../types/yantrik';
import { ModuleHeader } from '../ui/MotionPrimitives';

export const Studio3DModule: React.FC = () => {
  const [modelId, setModelId] = useState<BuildingModelId>('office');
  const [wireframe, setWireframe] = useState(false);
  const [dayMode, setDayMode] = useState(false);
  const [exploded, setExploded] = useState(0);
  const [floorCount, setFloorCount] = useState(6);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [componentFilter, setComponentFilter] = useState<StructuralComponentFilter>('all');
  const [scanLine, setScanLine] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  const spec = BUILDING_MODEL_SPECS.find((s) => s.id === modelId) || BUILDING_MODEL_SPECS[0];

  const handleSelectModel = (id: BuildingModelId) => {
    setModelId(id);
    setSelectedFloor(null);
    setExploded(0);
    setComponentFilter('all');
  };

  return (
    <div>
      <ModuleHeader
        title="YANTRIK 3D Architecture Studio"
        description="Inspect six procedural holographic building models in real time. Orbit, zoom, isolate floors, highlight structural columns/beams/slabs, toggle wireframe or day/night lighting, and expand an exploded layer view."
      />

      {/* Full-width unobstructed 3D viewport with collapsible bottom control dock */}
      <div className="blueprint-frame relative rounded-xl overflow-hidden border border-[#21D4FD]/30 bg-[#050A14] h-[560px] mb-6 shadow-[0_0_40px_rgba(8,123,255,0.14)]">
        <ArchitecturalViewer3D
          modelId={modelId}
          wireframe={wireframe}
          dayMode={dayMode}
          explodedAmount={exploded}
          selectedFloor={selectedFloor}
          highlightComponent={componentFilter}
          showScanLine={scanLine}
          autoRotate={autoRotate}
          onFloorCountChange={setFloorCount}
          onComponentHover={setHoveredPart}
        />

        {/* Minimal Top-Left Spec Title */}
        <div
          className="pointer-events-none absolute top-4 right-4 max-w-xs text-right px-3.5 py-2.5 rounded-lg border border-[#21D4FD]/25"
          style={{ backgroundColor: 'rgba(5, 10, 20, 0.86)' }}
        >
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#21D4FD]">{spec.category}</p>
          <h2 className="font-display text-sm font-semibold text-[#F4FAFF] mt-0.5">{spec.name}</h2>
          <p className="font-mono text-[11px] text-[#94A9BF] mt-0.5 tabular-nums">
            {spec.floors} Floor(s) · {spec.widthM}m × {spec.depthM}m × {spec.heightM}m
          </p>
          {hoveredPart && <p className="font-mono text-[10px] text-[#8CEBFF] mt-1">{hoveredPart}</p>}
        </div>

        {/* Unified Collapsible Bottom Control Dock (zero side-panel occlusion) */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(940px,95%)] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-md border border-b-0 border-[#21D4FD]/30 text-[11px] font-mono text-[#8CEBFF] transition-colors"
            style={{ backgroundColor: 'rgba(11, 20, 36, 0.94)' }}
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
          </button>

          {dockOpen && (
            <div
              className="w-full rounded-xl border border-[#21D4FD]/35 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              style={{ backgroundColor: 'rgba(8, 15, 29, 0.94)' }}
            >
              {/* View toggles */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setWireframe((w) => !w)}
                  className={`px-2.5 py-1.5 rounded-md border font-mono text-[11px] transition-colors ${
                    wireframe ? 'bg-[#087BFF] border-[#21D4FD] text-white' : 'border-slate-700 text-[#94A9BF] hover:text-white'
                  }`}
                >
                  {wireframe ? 'Wireframe' : 'Solid + Edges'}
                </button>
                <button
                  type="button"
                  onClick={() => setDayMode((d) => !d)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-700 text-[#94A9BF] hover:text-white font-mono text-[11px]"
                >
                  {dayMode ? <Sun className="w-3.5 h-3.5 text-[#FFB547]" /> : <Moon className="w-3.5 h-3.5 text-[#21D4FD]" />}
                  <span>{dayMode ? 'Day' : 'Night'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScanLine((s) => !s)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border font-mono text-[11px] ${
                    scanLine ? 'border-[#21D4FD]/60 text-[#21D4FD]' : 'border-slate-700 text-[#94A9BF]'
                  }`}
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>Scan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((r) => !r)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border font-mono text-[11px] ${
                    autoRotate ? 'border-[#21D4FD]/60 text-[#21D4FD]' : 'border-slate-700 text-[#94A9BF]'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Orbit</span>
                </button>
              </div>

              {/* Structural Component Filter */}
              <div className="flex items-center gap-1">
                {(['all', 'column', 'beam', 'slab', 'facade'] as StructuralComponentFilter[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setComponentFilter(c)}
                    className={`px-2 py-1 rounded text-[11px] capitalize transition-colors ${
                      componentFilter === c ? 'bg-[#21D4FD] text-[#050A14] font-semibold' : 'text-[#94A9BF] hover:text-white'
                    }`}
                  >
                    {c === 'all' ? 'All' : c === 'facade' ? 'Glass' : `${c}s`}
                  </button>
                ))}
              </div>

              {/* Floor Selector */}
              <label className="flex items-center gap-1.5 font-mono text-[11px] text-[#94A9BF]">
                <Layers className="w-3.5 h-3.5 text-[#21D4FD]" />
                <select
                  value={selectedFloor === null ? 'all' : String(selectedFloor)}
                  onChange={(e) => setSelectedFloor(e.target.value === 'all' ? null : Number(e.target.value))}
                  className="bg-[#050A14] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                >
                  <option value="all">All Levels</option>
                  {Array.from({ length: floorCount }).map((_, idx) => (
                    <option key={idx} value={idx}>Level {idx + 1}</option>
                  ))}
                </select>
              </label>

              {/* Exploded View Slider */}
              <label className="flex items-center gap-2 font-mono text-[11px] text-[#94A9BF]">
                <span>Explode</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={exploded}
                  onChange={(e) => setExploded(Number(e.target.value))}
                  className="w-24 accent-[#21D4FD]"
                />
                <span className="tabular-nums text-[#8CEBFF] w-8">{Math.round(exploded * 100)}%</span>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* 6 Architectural Model Gallery Selector */}
      <h3 className="font-display text-lg font-semibold text-[#F4FAFF] mb-3">Procedural Model Gallery</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {BUILDING_MODEL_SPECS.map((m) => {
          const active = m.id === modelId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectModel(m.id)}
              className={`text-left rounded-xl p-5 border transition-colors ${
                active
                  ? 'bg-[#087BFF]/15 border-[#21D4FD] shadow-[0_0_24px_rgba(33,212,253,0.16)]'
                  : 'glow-surface'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                <span className="text-[#21D4FD]">{m.category}</span>
                <span className="text-[#94A9BF] tabular-nums">{m.areaSqft.toLocaleString('en-IN')} sq. ft.</span>
              </div>
              <h4 className="font-display text-base font-semibold text-[#F4FAFF]">{m.name}</h4>
              <p className="text-xs text-[#94A9BF] mt-1.5 leading-relaxed">{m.description}</p>
              <p className="text-[11px] font-mono text-[#8CEBFF]/80 mt-2.5">System: {m.structuralSystem}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
