import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { ModuleHeader, ResilientImage } from '../ui/MotionPrimitives';
import { ArchitecturalViewer3D } from '../ArchitecturalViewer3D';
import { BuildingModelId, GENERATED_IMAGES, PortfolioProject } from '../../types/yantrik';

const DEMO_PORTFOLIO: PortfolioProject[] = [
  {
    id: 'pf-1',
    name: 'Sample Commercial Plaza (DEMO)',
    location: 'Hyderabad, Telangana',
    category: 'Commercial',
    completionYear: '2026',
    builtUpArea: 12500,
    floors: 5,
    modelId: 'commercial',
    imageUrl: GENERATED_IMAGES.heroSite,
    beforeImageUrl: GENERATED_IMAGES.demoOverview,
    description: 'Clearly labeled demonstration portfolio entry illustrating a five-storey commercial podium and glazed office facade.',
    materialsUsed: ['M30 Ready-Mix Concrete', 'Fe 550D TMT Steel', 'Double-Glazed Curtain Wall', 'Vitrified Flooring'],
    timelineSummary: '14-month illustrative schedule from excavation to final commissioning.',
    highlights: ['Podium parking deck', 'Modular formwork cycle', 'Rainwater recharge pit'],
    isDemoSample: true,
  },
  {
    id: 'pf-2',
    name: 'Sample Courtyard Villa (DEMO)',
    location: 'Bengaluru, Karnataka',
    category: 'Luxury Architecture',
    completionYear: '2025',
    builtUpArea: 4600,
    floors: 3,
    modelId: 'villa',
    imageUrl: GENERATED_IMAGES.planningBlueprint,
    beforeImageUrl: GENERATED_IMAGES.safetySite,
    description: 'Clearly labeled demonstration entry showcasing cantilevered terraces, steel pergola roof beams, and passive daylighting.',
    materialsUsed: ['AAC Blocks', 'OPC 53 Cement', 'Structural Steel Louvers', 'Natural Stone Cladding'],
    timelineSummary: '11-month illustrative residential build.',
    highlights: ['Sky terrace lounge', 'Low-heat facade glazing', 'Dedicated solar deck'],
    isDemoSample: true,
  },
  {
    id: 'pf-3',
    name: 'Sample Logistics Warehouse (DEMO)',
    location: 'Pune, Maharashtra',
    category: 'Industrial',
    completionYear: '2026',
    builtUpArea: 14200,
    floors: 1,
    modelId: 'warehouse',
    imageUrl: GENERATED_IMAGES.demoOverview,
    description: 'Clearly labeled demonstration entry showing a long-span pre-engineered steel portal frame warehouse with VDF flooring.',
    materialsUsed: ['PEB Steel Portal Frames', 'Vacuum Dewatered Concrete (VDF)', 'Insulated Roof Sheeting'],
    timelineSummary: '8-month illustrative fast-track steel erection.',
    highlights: ['Column-free interior span', 'Natural clerestory ventilation', 'Dock-level loading bays'],
    isDemoSample: true,
  },
];

const CATEGORIES = ['All', 'Residential', 'Commercial', 'Industrial', 'Infrastructure', 'Interior & Renovation', 'Luxury Architecture'] as const;

export const PortfolioModule: React.FC = () => {
  const [items, setItems] = useState<PortfolioProject[]>(DEMO_PORTFOLIO);
  const [category, setCategory] = useState<string>('All');
  const [selected, setSelected] = useState<PortfolioProject | null>(null);
  const [showBefore, setShowBefore] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    location: '',
    category: 'Residential' as PortfolioProject['category'],
    completionYear: '2026',
    builtUpArea: 2400,
    floors: 2,
    modelId: 'house' as BuildingModelId,
    description: '',
  });

  const visible = items.filter((i) => category === 'All' || i.category === category);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setItems((prev) => [
      {
        ...form,
        id: `pf-${Date.now()}`,
        imageUrl: GENERATED_IMAGES.heroSite,
        materialsUsed: ['RCC Frame', 'TMT Steel', 'Masonry Blocks'],
        timelineSummary: 'Custom user-added portfolio entry.',
        highlights: ['Added by project owner'],
        isDemoSample: false,
      },
      ...prev,
    ]);
    setAddOpen(false);
    setForm({ ...form, name: '', location: '', description: '' });
  };

  return (
    <div>
      <ModuleHeader
        title="Our Engineering Legacy"
        description="Showcase completed construction projects with interactive 3D model previews, specifications, materials, and before/after comparisons."
        demoNote
        actions={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#087BFF] hover:bg-[#21D4FD] text-[#050A14] font-display font-bold text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        }
      />

      <div className="mb-5 rounded-xl border border-[#FFB547]/30 bg-[#FFB547]/10 p-3.5 text-xs text-[#FFE2B2]">
        Honest data notice: The preloaded portfolio entries below are clearly labeled <strong>DEMO</strong> templates so no fictional company achievements are presented as real projects. Click “Add Project” to publish your own real completed work.
      </div>

      <div className="flex flex-wrap gap-1.5 mb-6">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              category === c ? 'bg-[#21D4FD] text-[#050A14] font-semibold' : 'bg-[#0B1424] border border-slate-800 text-[#94A9BF] hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((proj) => (
          <div
            key={proj.id}
            onClick={() => { setSelected(proj); setShowBefore(false); }}
            className="glow-surface rounded-xl overflow-hidden cursor-pointer flex flex-col group"
          >
            <div className="h-52 relative overflow-hidden" data-cursor="inspect">
              <ResilientImage src={proj.imageUrl} alt={proj.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050A14] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-mono">
                <span className="text-[#21D4FD]">{proj.category}</span>
                <span className="text-[#F4FAFF]">{proj.completionYear}</span>
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h2 className="font-display text-lg font-semibold text-[#F4FAFF] group-hover:text-[#21D4FD] transition-colors">
                {proj.name}
              </h2>
              <p className="text-xs text-[#94A9BF] mt-0.5">{proj.location} · {proj.builtUpArea.toLocaleString('en-IN')} sq. ft. · {proj.floors} floor(s)</p>
              <p className="text-sm text-[#94A9BF] mt-3 leading-relaxed flex-1 line-clamp-3">{proj.description}</p>
              <p className="text-xs font-mono text-[#8CEBFF] mt-4">Open 3D model &amp; full details →</p>
            </div>
          </div>
        ))}
      </div>

      {/* Project Detail Modal with live 3D model */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0B1424] border border-[#21D4FD]/40 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <p className="font-mono text-xs text-[#21D4FD]">
                  {selected.category} · {selected.completionYear} {selected.isDemoSample ? '· DEMO TEMPLATE' : ''}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#F4FAFF] mt-1">{selected.name}</h2>
                <p className="text-sm text-[#94A9BF]">{selected.location}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-[#94A9BF] hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-xl overflow-hidden border border-[#21D4FD]/30 h-72 bg-[#050A14]">
                <ArchitecturalViewer3D modelId={selected.modelId} wireframe={false} autoRotate compact />
              </div>
              <div className="rounded-xl overflow-hidden border border-slate-700 h-72 relative">
                <ResilientImage
                  src={showBefore && selected.beforeImageUrl ? selected.beforeImageUrl : selected.imageUrl}
                  alt={selected.name}
                />
                {selected.beforeImageUrl && (
                  <button
                    type="button"
                    onClick={() => setShowBefore((b) => !b)}
                    className="absolute bottom-3 right-3 px-3 py-1.5 rounded-md bg-[#050A14]/90 border border-[#21D4FD]/50 text-xs font-mono text-[#8CEBFF]"
                  >
                    {showBefore ? 'Show Completed' : 'Show Progress / Before'}
                  </button>
                )}
              </div>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">{selected.description}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="rounded-lg bg-[#050A14] border border-slate-800 p-4">
                <h3 className="text-[#21D4FD] font-semibold mb-2">Specifications</h3>
                <p className="text-slate-300">Built-up area: {selected.builtUpArea.toLocaleString('en-IN')} sq. ft.</p>
                <p className="text-slate-300 mt-1">Floors: {selected.floors}</p>
                <p className="text-slate-300 mt-1">Timeline: {selected.timelineSummary}</p>
              </div>
              <div className="rounded-lg bg-[#050A14] border border-slate-800 p-4">
                <h3 className="text-[#21D4FD] font-semibold mb-2">Materials Used</h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-300">
                  {selected.materialsUsed.map((m) => <li key={m}>{m}</li>)}
                </ul>
              </div>
              <div className="rounded-lg bg-[#050A14] border border-slate-800 p-4">
                <h3 className="text-[#21D4FD] font-semibold mb-2">Project Highlights</h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-300">
                  {selected.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Portfolio Project Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form onSubmit={handleAdd} className="bg-[#0B1424] border border-slate-700 rounded-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#F4FAFF]">Publish Portfolio Project</h2>
              <button type="button" onClick={() => setAddOpen(false)} className="text-[#94A9BF] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input required placeholder="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white" />
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as PortfolioProject['category'] })} className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white">
                {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
              </select>
              <input type="number" placeholder="Area (sq. ft.)" value={form.builtUpArea} onChange={(e) => setForm({ ...form, builtUpArea: Number(e.target.value) })} className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white" />
              <select value={form.modelId} onChange={(e) => setForm({ ...form, modelId: e.target.value as BuildingModelId })} className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white">
                <option value="house">3D: House</option>
                <option value="villa">3D: Villa</option>
                <option value="commercial">3D: Commercial</option>
                <option value="highrise">3D: High-Rise</option>
                <option value="warehouse">3D: Warehouse</option>
                <option value="office">3D: Office</option>
              </select>
            </div>
            <textarea rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-lg border border-slate-700 text-xs text-slate-300">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#087BFF] text-[#050A14] font-bold text-xs">Publish</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
