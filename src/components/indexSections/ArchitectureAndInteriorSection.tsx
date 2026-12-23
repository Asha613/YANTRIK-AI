import React, { useState } from 'react';
import { Box, Layers, RotateCw, ScanLine, Sofa, Zap } from 'lucide-react';
import {
  ArchitectureViewMode,
  BalconyStyle,
  InteriorRoomId,
  InteriorStyleId,
  RoofStyle,
  UserProjectConfig,
} from '../../types/yantrik';
import { StructuralComponentFilter } from '../../lib/neonArchitectureEngine';
import { INTERIOR_ROOM_COSTS, STYLE_COST_MULTIPLIER } from '../../lib/projectPlanEngine';
import { CameraPreset, NeonArchitectureViewer } from '../NeonArchitectureViewer';
import { formatINR } from '../../lib/calculations';

const ROOMS: { id: InteriorRoomId; label: string }[] = [
  { id: 'living', label: 'Living Room' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'bathroom', label: 'Bathroom' },
  { id: 'dining', label: 'Dining Area' },
  { id: 'balcony', label: 'Balcony' },
];

const STYLES: InteriorStyleId[] = ['Modern', 'Minimalist', 'Contemporary', 'Luxury', 'Traditional', 'Industrial'];

const EXTERIOR_SWATCHES = ['#1e60a8', '#335d8a', '#1d4d6b', '#4b5c74', '#2c4f4f', '#6b4d42'];
const WALL_SWATCHES = ['#1b3557', '#274060', '#384b61', '#2f4538', '#4a3d4d', '#54473c'];
const FLOOR_SWATCHES = ['#0f233d', '#1c2b3a', '#3a3028', '#2a2e33', '#223344', '#403830'];

export const ArchitectureAndInteriorSection: React.FC<{
  config: UserProjectConfig;
  onChange: (next: UserProjectConfig) => void;
}> = ({ config, onChange }) => {
  const [activeTab, setActiveTab] = useState<'exterior' | 'interior'>('exterior');
  const [viewMode, setViewMode] = useState<ArchitectureViewMode>('neon');
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [floorCount, setFloorCount] = useState(config.floors);
  const [highlight, setHighlight] = useState<StructuralComponentFilter>('all');
  const [exploded, setExploded] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [scanLine, setScanLine] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [assemblyKey, setAssemblyKey] = useState(0);

  const interior = config.interior;
  const estInteriorTotal = Math.round(
    interior.selectedRooms.reduce((sum, r) => sum + INTERIOR_ROOM_COSTS[r], 0) *
      (STYLE_COST_MULTIPLIER[interior.style] || 1) *
      (interior.furnitureLayout === 'Spacious' ? 1.15 : interior.furnitureLayout === 'Compact' ? 0.85 : 1)
  );

  const toggleRoomIncluded = (roomId: InteriorRoomId) => {
    const exists = interior.selectedRooms.includes(roomId);
    const nextRooms = exists
      ? interior.selectedRooms.filter((r) => r !== roomId)
      : [...interior.selectedRooms, roomId];
    onChange({ ...config, interior: { ...interior, selectedRooms: nextRooms } });
  };

  return (
    <section id="design-3d" className="scroll-mt-24 py-14 sm:py-16 border-t border-cyan-500/15">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#21D4FD] uppercase mb-2">
            Step 04 — YANTRIK Neon Architecture Engine
          </p>
          <h2 className="font-hero text-2xl sm:text-4xl font-bold text-[#F4FAFF] tracking-wide">
            {activeTab === 'exterior' ? 'INTERACTIVE 3D BUILDING' : 'DESIGN YOUR INTERIOR'}
          </h2>
          <p className="text-sm text-[#94A9BF] mt-2 max-w-2xl">
            Every structure has its own geometry; every design shares the signature electric-blue wireframe &amp; lightning energy identity.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setActiveTab('exterior'); setSelectedFloor(null); setExploded(0); }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'exterior'
                ? 'bg-[#21D4FD] text-[#050A14] border-[#21D4FD]'
                : 'bg-[#0B1424] border-slate-700 text-[#94A9BF] hover:text-white'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>3D Building</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('interior')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'interior'
                ? 'bg-[#21D4FD] text-[#050A14] border-[#21D4FD]'
                : 'bg-[#0B1424] border-slate-700 text-[#94A9BF] hover:text-white'
            }`}
          >
            <Sofa className="w-4 h-4" />
            <span>3D Interiors</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher Bar (shared signature modes) */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'neon', label: 'Neon Wireframe' },
              { id: 'realistic', label: 'Realistic' },
              { id: 'blueprint', label: 'Blueprint' },
              { id: 'hybrid', label: 'Hybrid Neon + Real' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                viewMode === m.id
                  ? 'bg-[#087BFF]/30 border-[#21D4FD] text-[#F4FAFF]'
                  : 'bg-[#0B1424] border-slate-800 text-[#94A9BF] hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['iso', 'front', 'side', 'top'] as CameraPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setCameraPreset(p)}
              className={`px-2.5 py-1.5 rounded-md font-mono text-[11px] uppercase border transition-colors ${
                cameraPreset === p ? 'border-[#21D4FD] text-[#21D4FD] bg-[#0B1424]' : 'border-slate-800 text-[#94A9BF] hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAssemblyKey((k) => k + 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#21D4FD]/40 text-[#8CEBFF] hover:text-white text-[11px] font-mono"
            title="Replay Lightning Assembly"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>
        </div>
      </div>

      {/* Main 3D Viewport + Side Customization Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 blueprint-frame rounded-2xl overflow-hidden border border-[#21D4FD]/35 bg-[#050A14] h-[440px] sm:h-[520px] relative">
          <NeonArchitectureViewer
            kind={activeTab === 'interior' ? 'interior' : 'building'}
            modelId={config.modelId}
            floors={config.floors}
            exteriorColor={config.exteriorColor}
            roofStyle={config.roofStyle}
            balconyStyle={config.balconyStyle}
            roomId={interior.activeRoom}
            interiorStyle={interior.style}
            wallColor={interior.wallColor}
            floorColor={interior.floorColor}
            lightingMood={interior.lightingMood}
            furnitureLayout={interior.furnitureLayout}
            viewMode={viewMode}
            selectedFloor={activeTab === 'exterior' ? selectedFloor : null}
            highlightComponent={activeTab === 'exterior' ? highlight : 'all'}
            explodedAmount={activeTab === 'exterior' ? exploded : 0}
            autoRotate={autoRotate}
            showScanLine={scanLine}
            cameraPreset={cameraPreset}
            assemblyKey={assemblyKey}
            allowFullscreen
            onFloorCountChange={setFloorCount}
          />
          <div
            className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2"
          >
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#21D4FD]/35 text-[11px] font-mono text-[#8CEBFF]"
              style={{ backgroundColor: 'rgba(5, 10, 20, 0.88)' }}
            >
              <RotateCw className={`w-3 h-3 ${autoRotate ? 'text-[#21D4FD]' : 'text-slate-500'}`} />
              <span>Orbit</span>
            </button>
            <button
              type="button"
              onClick={() => setScanLine((v) => !v)}
              className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#21D4FD]/35 text-[11px] font-mono text-[#8CEBFF]"
              style={{ backgroundColor: 'rgba(5, 10, 20, 0.88)' }}
            >
              <ScanLine className={`w-3 h-3 ${scanLine ? 'text-[#21D4FD]' : 'text-slate-500'}`} />
              <span>Scan Beam</span>
            </button>
          </div>
        </div>

        {/* Controls Drawer */}
        <div className="lg:col-span-4 glow-surface rounded-2xl p-5 space-y-5 overflow-y-auto max-h-[520px]">
          {activeTab === 'exterior' ? (
            <>
              <div>
                <p className="font-mono text-[11px] uppercase text-[#21D4FD] mb-2 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Structural Inspection</span>
                </p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {(['all', 'column', 'beam', 'slab', 'facade', 'roof'] as StructuralComponentFilter[]).map((part) => (
                    <button
                      key={part}
                      type="button"
                      onClick={() => setHighlight(part)}
                      className={`px-2.5 py-1 rounded text-[11px] capitalize border ${
                        highlight === part ? 'bg-[#087BFF]/30 border-[#21D4FD] text-white' : 'border-slate-800 bg-[#050A14] text-[#94A9BF]'
                      }`}
                    >
                      {part}
                    </button>
                  ))}
                </div>
                <label className="block mb-3">
                  <span className="text-xs text-[#94A9BF]">Exploded View: <strong className="font-mono text-[#8CEBFF]">{Math.round(exploded * 100)}%</strong></span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={exploded}
                    onChange={(e) => setExploded(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#21D4FD]"
                  />
                </label>
                <div>
                  <span className="text-xs text-[#94A9BF] block mb-1.5">Isolate Floor</span>
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedFloor(null)}
                      className={`px-2.5 py-1 rounded text-[11px] font-mono border ${
                        selectedFloor === null ? 'border-[#21D4FD] text-[#21D4FD] bg-[#087BFF]/20' : 'border-slate-800 text-[#94A9BF]'
                      }`}
                    >
                      All
                    </button>
                    {Array.from({ length: floorCount }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedFloor(idx)}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono border ${
                          selectedFloor === idx ? 'border-[#21D4FD] text-[#21D4FD] bg-[#087BFF]/20' : 'border-slate-800 text-[#94A9BF]'
                        }`}
                      >
                        L{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-3">
                <p className="font-mono text-[11px] uppercase text-[#21D4FD]">Customize Building Design</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="text-[11px] text-[#94A9BF]">Roof Style</span>
                    <select
                      value={config.roofStyle}
                      onChange={(e) => onChange({ ...config, roofStyle: e.target.value as RoofStyle })}
                      className="mt-1 w-full px-2.5 py-1.5 rounded bg-[#050A14] border border-slate-700 text-xs text-white"
                    >
                      <option value="flat">Flat Parapet</option>
                      <option value="sloped">Sloped / Pitched</option>
                      <option value="pergola">Sky Pergola</option>
                      <option value="gable">Gable Truss</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#94A9BF]">Balcony</span>
                    <select
                      value={config.balconyStyle}
                      onChange={(e) => onChange({ ...config, balconyStyle: e.target.value as BalconyStyle })}
                      className="mt-1 w-full px-2.5 py-1.5 rounded bg-[#050A14] border border-slate-700 text-xs text-white"
                    >
                      <option value="glass">Glass Railing</option>
                      <option value="cantilever">Cantilevered</option>
                      <option value="wrap">Wrap-Around</option>
                      <option value="none">None</option>
                    </select>
                  </label>
                </div>
                <div>
                  <span className="text-[11px] text-[#94A9BF] block mb-1.5">Exterior Tone</span>
                  <div className="flex gap-2">
                    {EXTERIOR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onChange({ ...config, exteriorColor: hex })}
                        className={`w-7 h-7 rounded-full border-2 transition-transform ${
                          config.exteriorColor === hex ? 'border-[#21D4FD] scale-110' : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Select exterior tone ${hex}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="font-mono text-[11px] uppercase text-[#21D4FD] mb-2">Select 3D Room Template</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {ROOMS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onChange({ ...config, interior: { ...interior, activeRoom: r.id } })}
                      className={`px-3 py-2 rounded-lg text-xs border text-left transition-colors ${
                        interior.activeRoom === r.id
                          ? 'bg-[#087BFF]/25 border-[#21D4FD] text-white font-semibold'
                          : 'bg-[#050A14] border-slate-800 text-[#94A9BF] hover:text-white'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[11px] text-[#94A9BF]">Interior Style</span>
                  <select
                    value={interior.style}
                    onChange={(e) => onChange({ ...config, interior: { ...interior, style: e.target.value as InteriorStyleId } })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded bg-[#050A14] border border-slate-700 text-xs text-white"
                  >
                    {STYLES.map((st) => <option key={st}>{st}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#94A9BF]">Layout</span>
                  <select
                    value={interior.furnitureLayout}
                    onChange={(e) => onChange({ ...config, interior: { ...interior, furnitureLayout: e.target.value as typeof interior.furnitureLayout } })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded bg-[#050A14] border border-slate-700 text-xs text-white"
                  >
                    <option>Compact</option>
                    <option>Balanced</option>
                    <option>Spacious</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-[11px] text-[#94A9BF]">Lighting Mood</span>
                <select
                  value={interior.lightingMood}
                  onChange={(e) => onChange({ ...config, interior: { ...interior, lightingMood: e.target.value as typeof interior.lightingMood } })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded bg-[#050A14] border border-slate-700 text-xs text-white"
                >
                  <option>Cool Cyber</option>
                  <option>Warm Ambient</option>
                  <option>Daylight Neutral</option>
                </select>
              </label>

              <div>
                <span className="text-[11px] text-[#94A9BF] block mb-1.5">Wall Colour</span>
                <div className="flex gap-2">
                  {WALL_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onChange({ ...config, interior: { ...interior, wallColor: hex } })}
                      className={`w-6 h-6 rounded-full border-2 ${interior.wallColor === hex ? 'border-[#21D4FD] scale-110' : 'border-slate-700'}`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] text-[#94A9BF] block mb-1.5">Floor Finish Tone</span>
                <div className="flex gap-2">
                  {FLOOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onChange({ ...config, interior: { ...interior, floorColor: hex } })}
                      className={`w-6 h-6 rounded-full border-2 ${interior.floorColor === hex ? 'border-[#21D4FD] scale-110' : 'border-slate-700'}`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2">
                <p className="text-[11px] text-[#94A9BF]">Include Rooms in Cost Estimate:</p>
                <div className="flex flex-wrap gap-1.5">
                  {ROOMS.map((r) => {
                    const checked = interior.selectedRooms.includes(r.id);
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => toggleRoomIncluded(r.id)}
                        className={`px-2 py-1 rounded text-[10px] font-mono border ${
                          checked ? 'bg-[#39D98A]/15 border-[#39D98A]/60 text-[#39D98A]' : 'border-slate-800 text-slate-500'
                        }`}
                      >
                        {checked ? '✓ ' : '+ '}{r.label}
                      </button>
                    );
                  })}
                </div>
                <p className="font-mono text-xs text-[#21D4FD] pt-1">
                  Est. Interior Package: <strong>{formatINR(estInteriorTotal)}</strong>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
