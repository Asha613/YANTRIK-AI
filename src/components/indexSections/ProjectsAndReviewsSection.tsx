import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Plus, Star, X } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BuildingModelId, CustomerReview, GENERATED_IMAGES, PortfolioProject } from '../../types/yantrik';
import { NeonArchitectureViewer } from '../NeonArchitectureViewer';
import { ResilientImage } from '../ui/MotionPrimitives';
import { formatCompactINR } from '../../lib/calculations';

const DEMO_PROJECTS: PortfolioProject[] = [
  {
    id: 'pf-demo-1',
    name: 'Sample Commercial Plaza (DEMO)',
    location: 'Hyderabad, Telangana',
    category: 'Commercial',
    completionYear: '2026',
    builtUpArea: 12500,
    floors: 5,
    modelId: 'commercial',
    imageUrl: GENERATED_IMAGES.heroSite,
    beforeImageUrl: GENERATED_IMAGES.planningBlueprint,
    description: 'Clearly labeled sample demonstration entry illustrating a 5-floor glazed retail podium and office block.',
    materialsUsed: ['M30 RMC Concrete', 'Fe 550D TMT Steel', 'Double-Glazed Curtain Wall'],
    estimatedCost: 26500000,
    actualCost: 27400000,
    estimatedDuration: '14 months',
    actualDuration: '14.5 months',
    rating: 5,
    reviewQuote: 'Sample review placeholder — real verified customer feedback replaces this card.',
    reviewerName: 'Demo Template',
    timelineSummary: 'Illustrative demo schedule.',
    highlights: ['Podium parking deck', 'Low-heat facade glazing', 'Rainwater recharge pit'],
    isDemoSample: true,
  },
  {
    id: 'pf-demo-2',
    name: 'Sample Courtyard Villa (DEMO)',
    location: 'Bengaluru, Karnataka',
    category: 'Villas',
    completionYear: '2025',
    builtUpArea: 4600,
    floors: 3,
    modelId: 'villa',
    imageUrl: GENERATED_IMAGES.demoOverview,
    beforeImageUrl: GENERATED_IMAGES.planningBlueprint,
    description: 'Clearly labeled sample demonstration villa featuring cantilevered decks, steel pergola roof louvers, and pool plinth.',
    materialsUsed: ['AAC Blocks', 'OPC 53 Cement', 'Structural Steel Louvers'],
    estimatedCost: 11200000,
    actualCost: 10950000,
    estimatedDuration: '11 months',
    actualDuration: '11 months',
    rating: 5,
    reviewQuote: 'Sample review placeholder illustrating project-linked rating display.',
    reviewerName: 'Demo Template',
    timelineSummary: 'Illustrative demo build.',
    highlights: ['Floating sky terrace', 'Passive daylighting atrium', 'Solar deck'],
    isDemoSample: true,
  },
  {
    id: 'pf-demo-3',
    name: 'Sample Apartment Block (DEMO)',
    location: 'Chennai, Tamil Nadu',
    category: 'Apartments',
    completionYear: '2026',
    builtUpArea: 18500,
    floors: 6,
    modelId: 'apartment',
    imageUrl: GENERATED_IMAGES.safetySite,
    beforeImageUrl: GENERATED_IMAGES.planningBlueprint,
    description: 'Clearly labeled sample residential tower demonstrating central shear core shaft and modular balcony bands.',
    materialsUsed: ['M25 Concrete', 'Fly Ash Bricks', 'UPVC Acoustic Windows'],
    estimatedCost: 39000000,
    estimatedDuration: '18 months',
    timelineSummary: 'Illustrative demo apartment tower.',
    highlights: ['Modular formwork cycle', 'Central lift core', 'EV charging bays'],
    isDemoSample: true,
  },
  {
    id: 'pf-demo-4',
    name: 'Sample Duplex Residence (DEMO)',
    location: 'Pune, Maharashtra',
    category: 'Residential',
    completionYear: '2025',
    builtUpArea: 2450,
    floors: 2,
    modelId: 'duplex',
    imageUrl: GENERATED_IMAGES.heroSite,
    beforeImageUrl: GENERATED_IMAGES.planningBlueprint,
    description: 'Clearly labeled sample two-storey duplex featuring an internal void atrium and sloped roof plane.',
    materialsUsed: ['AAC Blocks', 'Vitrified Tiles', 'Teak Main Frame'],
    estimatedCost: 4800000,
    actualCost: 4920000,
    estimatedDuration: '9 months',
    actualDuration: '9.5 months',
    timelineSummary: 'Illustrative residential duplex.',
    highlights: ['Glazed stair atrium', 'Cantilever balcony', 'Rainwater harvesting'],
    isDemoSample: true,
  },
  {
    id: 'pf-demo-5',
    name: 'Sample Logistics Warehouse (DEMO)',
    location: 'Indore, Madhya Pradesh',
    category: 'Industrial',
    completionYear: '2026',
    builtUpArea: 14200,
    floors: 1,
    modelId: 'warehouse',
    imageUrl: GENERATED_IMAGES.demoOverview,
    beforeImageUrl: GENERATED_IMAGES.planningBlueprint,
    description: 'Clearly labeled sample pre-engineered steel portal frame warehouse with VDF flooring and loading bays.',
    materialsUsed: ['PEB Steel Frames', 'VDF Concrete Slab', 'Insulated Cladding'],
    estimatedCost: 22400000,
    estimatedDuration: '8 months',
    timelineSummary: 'Illustrative fast-track PEB warehouse.',
    highlights: ['Column-free span', 'Dock-level shutters', 'Ridge ventilation'],
    isDemoSample: true,
  },
  {
    id: 'pf-demo-6',
    name: 'Sample Modern Renovation (DEMO)',
    location: 'Kochi, Kerala',
    category: 'Renovation',
    completionYear: '2026',
    builtUpArea: 1850,
    floors: 2,
    modelId: '3bhk',
    imageUrl: GENERATED_IMAGES.crackConcrete,
    beforeImageUrl: GENERATED_IMAGES.planningBlueprint,
    description: 'Clearly labeled sample retrofit and facade modernization project for an existing G+1 home.',
    materialsUsed: ['Repair Mortar', 'Waterproofing Membrane', 'Exterior Emulsion'],
    estimatedCost: 2100000,
    estimatedDuration: '4 months',
    timelineSummary: 'Illustrative structural repair & finish upgrade.',
    highlights: ['Waterproof slab treatment', 'Re-plastered exterior', 'LED facade lighting'],
    isDemoSample: true,
  },
];

const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-tpl-1',
    projectId: 'pf-demo-1',
    projectName: 'Sample Commercial Plaza (DEMO)',
    reviewerName: 'Sample Review Template',
    role: 'Direct Feedback Placeholder',
    rating: 5,
    comment: 'This clearly labeled template illustrates how verified customer reviews appear. Submit a real review below to add genuine feedback.',
    date: '2026-12-10',
    source: 'direct',
    isDemoTemplate: true,
  },
];

const CATEGORIES = ['All', 'Residential', 'Villas', 'Apartments', 'Commercial', 'Industrial', 'Renovation'] as const;

export const ProjectsAndReviewsSection: React.FC<{
  onToast: (title: string, msg: string) => void;
}> = ({ onToast }) => {
  const [projects, setProjects] = useState<PortfolioProject[]>(DEMO_PROJECTS);
  const [category, setCategory] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(DEMO_PROJECTS[0].id);
  const [compareSlider, setCompareSlider] = useState(50);
  const [addOpen, setAddOpen] = useState(false);

  const [newProj, setNewProj] = useState({
    name: '',
    location: '',
    category: 'Residential' as PortfolioProject['category'],
    completionYear: '2026',
    builtUpArea: 2200,
    floors: 2,
    modelId: 'independent_house' as BuildingModelId,
    estimatedCost: 4200000,
    description: '',
  });

  // Reviews state
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [revForm, setRevForm] = useState({
    projectName: DEMO_PROJECTS[0].name,
    reviewerName: '',
    role: 'Homeowner / Client',
    rating: 5,
    comment: '',
  });

  const filtered = projects.filter((p) => category === 'All' || p.category === category);
  const avgRating = useMemo(
    () => (reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0),
    [reviews]
  );
  const distribution = useMemo(
    () => [5, 4, 3, 2, 1].map((s) => ({ stars: `${s}★`, count: reviews.filter((r) => r.rating === s).length })),
    [reviews]
  );

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProj.name.trim()) return;
    const item: PortfolioProject = {
      ...newProj,
      id: `pf-user-${Date.now()}`,
      imageUrl: GENERATED_IMAGES.heroSite,
      beforeImageUrl: GENERATED_IMAGES.planningBlueprint,
      materialsUsed: ['User-Specified RCC', 'TMT Steel', 'Masonry'],
      timelineSummary: 'Custom user-added portfolio entry.',
      highlights: ['Added by administrator'],
      isDemoSample: false,
    };
    setProjects((prev) => [item, ...prev]);
    setExpandedId(item.id);
    setAddOpen(false);
    setNewProj({ ...newProj, name: '', location: '', description: '' });
    onToast('Project Published', `"${item.name}" added to the gallery.`);
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revForm.reviewerName.trim() || !revForm.comment.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        projectId: 'direct',
        projectName: revForm.projectName,
        reviewerName: revForm.reviewerName.trim(),
        role: revForm.role.trim() || 'Client',
        rating: revForm.rating,
        comment: revForm.comment.trim(),
        date: new Date().toISOString().slice(0, 10),
        source: 'direct',
        isDemoTemplate: false,
      },
      ...prev,
    ]);
    setRevForm({ ...revForm, reviewerName: '', comment: '', rating: 5 });
    onToast('Review Submitted', 'Your feedback has been recorded.');
  };

  return (
    <>
      {/* SECTION 8: OUR PROJECTS — FROM BLUEPRINT TO REALITY */}
      <section id="projects-gallery" className="scroll-mt-24 py-14 sm:py-16 border-t border-cyan-500/15">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#21D4FD] uppercase mb-2">
              Portfolio &amp; Digital Twins
            </p>
            <h2 className="font-hero text-2xl sm:text-4xl font-bold text-[#F4FAFF] tracking-wide">
              OUR PROJECTS — FROM BLUEPRINT TO REALITY
            </h2>
            <p className="text-sm text-[#94A9BF] mt-2 max-w-2xl">
              Every project has its own distinct 3D model and interactive before-vs-after blueprint comparison. Preloaded entries are clearly marked DEMO until real projects are published.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#087BFF] hover:bg-[#21D4FD] text-[#050A14] font-display font-bold text-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-6">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                category === c
                  ? 'bg-[#21D4FD] text-[#050A14] font-semibold'
                  : 'bg-[#0B1424] border border-slate-800 text-[#94A9BF] hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.map((proj) => {
            const expanded = expandedId === proj.id;
            return (
              <div key={proj.id} className="glow-surface rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : proj.id)}
                  className="w-full p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-[#0B1424]/70 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-20 h-16 rounded-lg overflow-hidden border border-cyan-500/20 shrink-0" data-cursor="inspect">
                      <ResilientImage src={proj.imageUrl} alt={proj.name} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                        <span className="text-[#21D4FD] uppercase">{proj.category}</span>
                        <span className="text-[#94A9BF]">· {proj.completionYear}</span>
                        {proj.isDemoSample && <span className="text-[#FFB547]">· DEMO SAMPLE</span>}
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-semibold text-[#F4FAFF] truncate mt-0.5">
                        {proj.name}
                      </h3>
                      <p className="text-xs text-[#94A9BF] truncate">
                        {proj.location} · {proj.builtUpArea.toLocaleString('en-IN')} sq ft · {proj.floors} floor(s)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    {proj.estimatedCost && (
                      <div className="text-right hidden sm:block">
                        <p className="text-[10px] font-mono text-[#94A9BF]">Est. Cost</p>
                        <p className="font-mono text-sm font-semibold text-[#8CEBFF]">
                          {formatCompactINR(proj.estimatedCost)}
                        </p>
                      </div>
                    )}
                    {expanded ? (
                      <ChevronUp className="w-5 h-5 text-[#21D4FD]" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-[#94A9BF]" />
                    )}
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-slate-800/80 p-5 sm:p-6 space-y-5 bg-[#050A14]/65">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {/* Individual 3D Model */}
                      <div className="blueprint-frame rounded-xl overflow-hidden border border-[#21D4FD]/30 h-72 bg-[#050A14] relative">
                        <NeonArchitectureViewer
                          modelId={proj.modelId}
                          floors={proj.floors}
                          viewMode={compareSlider < 50 ? 'blueprint' : 'hybrid'}
                          compact
                          autoRotate
                          allowFullscreen
                        />
                        <div
                          className="pointer-events-none absolute bottom-2.5 left-3 right-3 px-3 py-1.5 rounded text-[11px] font-mono text-[#8CEBFF] flex justify-between"
                          style={{ backgroundColor: 'rgba(5, 10, 20, 0.88)' }}
                        >
                          <span>3D Model: {proj.modelId.toUpperCase()}</span>
                          <span>{compareSlider < 50 ? 'BEFORE (Blueprint)' : 'AFTER (Hybrid Neon)'}</span>
                        </div>
                      </div>

                      {/* Before / After Slider */}
                      <div className="space-y-2">
                        <div className="relative rounded-xl overflow-hidden border border-slate-700 h-72" data-cursor="inspect">
                          <img
                            src={proj.imageUrl}
                            alt={`${proj.name} completed`}
                            className="absolute inset-0 w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          {proj.beforeImageUrl && (
                            <div
                              className="absolute inset-0 overflow-hidden"
                              style={{ clipPath: `inset(0 ${100 - compareSlider}% 0 0)` }}
                            >
                              <img
                                src={proj.beforeImageUrl}
                                alt={`${proj.name} before blueprint`}
                                className="absolute inset-0 w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          )}
                          <div
                            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#21D4FD] shadow-[0_0_12px_#21D4FD]"
                            style={{ left: `${compareSlider}%` }}
                          />
                          <span className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-mono text-[#8CEBFF] bg-[#050A14]/85">
                            BEFORE
                          </span>
                          <span className="pointer-events-none absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-mono text-[#39D98A] bg-[#050A14]/85">
                            AFTER
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={compareSlider}
                          onChange={(e) => setCompareSlider(Number(e.target.value))}
                          className="w-full accent-[#21D4FD]"
                          aria-label="Before and after comparison slider"
                        />
                      </div>
                    </div>

                    <p className="text-sm text-slate-200 leading-relaxed">{proj.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div className="rounded-lg bg-[#0B1424] border border-slate-800 p-4 space-y-1">
                        <h4 className="font-mono text-[#21D4FD] uppercase mb-1.5">Cost &amp; Timeline</h4>
                        <p className="text-slate-300">Estimated: <strong className="font-mono text-white">{proj.estimatedCost ? formatCompactINR(proj.estimatedCost) : 'On request'}</strong></p>
                        <p className="text-slate-300">Actual: <strong className="font-mono text-white">{proj.actualCost ? formatCompactINR(proj.actualCost) : 'Not recorded'}</strong></p>
                        <p className="text-slate-300">Est. Duration: {proj.estimatedDuration || '—'}</p>
                        {proj.actualDuration && <p className="text-slate-300">Actual: {proj.actualDuration}</p>}
                      </div>
                      <div className="rounded-lg bg-[#0B1424] border border-slate-800 p-4">
                        <h4 className="font-mono text-[#21D4FD] uppercase mb-1.5">Materials Used</h4>
                        <ul className="list-disc pl-4 space-y-1 text-slate-300">
                          {proj.materialsUsed.map((mat) => <li key={mat}>{mat}</li>)}
                        </ul>
                      </div>
                      <div className="rounded-lg bg-[#0B1424] border border-slate-800 p-4">
                        <h4 className="font-mono text-[#21D4FD] uppercase mb-1.5">Highlights</h4>
                        <ul className="list-disc pl-4 space-y-1 text-slate-300">
                          {proj.highlights.map((h) => <li key={h}>{h}</li>)}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Project Modal */}
        {addOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <form
              onSubmit={handleAddProject}
              className="bg-[#0B1424] border border-[#21D4FD]/40 rounded-2xl w-full max-w-lg p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-white">Add Completed Project</h3>
                <button type="button" onClick={() => setAddOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                required
                placeholder="Project name"
                value={newProj.name}
                onChange={(e) => setNewProj({ ...newProj, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Location"
                  value={newProj.location}
                  onChange={(e) => setNewProj({ ...newProj, location: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white"
                />
                <select
                  value={newProj.category}
                  onChange={(e) => setNewProj({ ...newProj, category: e.target.value as PortfolioProject['category'] })}
                  className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
                </select>
                <input
                  type="number"
                  placeholder="Area (sq ft)"
                  value={newProj.builtUpArea}
                  onChange={(e) => setNewProj({ ...newProj, builtUpArea: Number(e.target.value) })}
                  className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white"
                />
                <select
                  value={newProj.modelId}
                  onChange={(e) => setNewProj({ ...newProj, modelId: e.target.value as BuildingModelId })}
                  className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white"
                >
                  <option value="independent_house">3D: Independent House</option>
                  <option value="1bhk">3D: 1 BHK</option>
                  <option value="2bhk">3D: 2 BHK</option>
                  <option value="3bhk">3D: 3 BHK</option>
                  <option value="4bhk">3D: 4 BHK</option>
                  <option value="duplex">3D: Duplex</option>
                  <option value="villa">3D: Luxury Villa</option>
                  <option value="apartment">3D: Apartment</option>
                  <option value="commercial">3D: Commercial</option>
                  <option value="office">3D: Office HQ</option>
                  <option value="warehouse">3D: Warehouse</option>
                </select>
              </div>
              <textarea
                rows={3}
                placeholder="Project description"
                value={newProj.description}
                onChange={(e) => setNewProj({ ...newProj, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-lg border border-slate-700 text-xs text-slate-300">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#21D4FD] text-[#050A14] font-bold text-xs">Publish</button>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* SECTION 9: CUSTOMER REVIEWS & RATINGS */}
      <section id="reviews" className="scroll-mt-24 py-14 sm:py-16 border-t border-cyan-500/15">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#21D4FD] uppercase mb-2">
              Trust &amp; Feedback
            </p>
            <h2 className="font-hero text-2xl sm:text-4xl font-bold text-[#F4FAFF] tracking-wide">
              CUSTOMER REVIEWS &amp; RATINGS
            </h2>
            <p className="text-sm text-[#94A9BF] mt-2 max-w-2xl">
              Direct customer testimonials are clearly separated from external Google Reviews. No reviews are ever fabricated or scraped.
            </p>
          </div>
          <a
            href="https://www.google.com/maps"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-700 hover:border-[#21D4FD]/60 text-xs text-[#8CEBFF]"
          >
            <span>Open Google Reviews</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glow-surface rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="font-hero text-4xl font-bold text-white tabular-nums">{avgRating.toFixed(1)}</span>
              <div>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className={`w-4 h-4 ${i <= Math.round(avgRating) ? 'fill-[#FFB547] text-[#FFB547]' : 'text-slate-600'}`} />
                  ))}
                </div>
                <p className="text-xs text-[#94A9BF] mt-0.5">{reviews.length} total entry(ies) · Google Places API: Not Connected</p>
              </div>
            </div>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} stroke="#94A9BF" fontSize={11} />
                  <YAxis type="category" dataKey="stars" stroke="#94A9BF" fontSize={11} width={32} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B1424', borderColor: '#21D4FD', fontSize: 12 }} />
                  <Bar dataKey="count" fill="#21D4FD" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <form onSubmit={handleAddReview} className="lg:col-span-7 glow-surface rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-white">Submit a Direct Review</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={revForm.projectName}
                onChange={(e) => setRevForm({ ...revForm, projectName: e.target.value })}
                placeholder="Associated project"
                className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white"
              />
              <input
                required
                value={revForm.reviewerName}
                onChange={(e) => setRevForm({ ...revForm, reviewerName: e.target.value })}
                placeholder="Your name *"
                className="px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#94A9BF]">Rating:</span>
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" onClick={() => setRevForm({ ...revForm, rating: s })} aria-label={`Rate ${s} stars`}>
                  <Star className={`w-5 h-5 ${s <= revForm.rating ? 'fill-[#FFB547] text-[#FFB547]' : 'text-slate-600'}`} />
                </button>
              ))}
            </div>
            <textarea
              required
              rows={2}
              value={revForm.comment}
              onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })}
              placeholder="Share honest feedback about quality, schedule, or design…"
              className="w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#087BFF] hover:bg-[#21D4FD] text-[#050A14] font-display font-bold text-xs">
              Post Direct Review
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          {reviews.map((r) => (
            <div key={r.id} className="glow-surface rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i <= r.rating ? 'fill-[#FFB547] text-[#FFB547]' : 'text-slate-700'}`} />
                  ))}
                </div>
                <span className="font-mono text-[10px] text-[#94A9BF]">
                  {r.isDemoTemplate ? 'DEMO TEMPLATE · DIRECT' : `DIRECT · ${r.date}`}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{r.comment}</p>
              <p className="text-[11px] font-mono text-[#8CEBFF]">{r.reviewerName} · {r.projectName}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};
