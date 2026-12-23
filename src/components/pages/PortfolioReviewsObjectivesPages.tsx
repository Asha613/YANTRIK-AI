import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Plus,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BuildingModelId, CustomerReview, GENERATED_IMAGES, PortfolioProject } from '../../types/yantrik';
import { NeonArchitectureViewer } from '../NeonArchitectureViewer';
import { ResilientImage } from '../ui/MotionPrimitives';
import { formatCompactINR } from '../../lib/calculations';
import { WeatherModule } from '../modules/WeatherModule';
import { SafetyModule } from '../modules/SafetyModule';
import { CrackModule } from '../modules/CrackModule';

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
    description: 'Clearly labeled sample two-storey duplex featuring a vertical glazed stair spine and offset deck.',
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
    description: 'Clearly labeled sample steel portal frame warehouse with ridge ventilation and three loading docks.',
    materialsUsed: ['PEB Steel Frames', 'VDF Concrete Slab', 'Insulated Cladding'],
    estimatedCost: 22400000,
    estimatedDuration: '8 months',
    timelineSummary: 'Illustrative fast-track PEB warehouse.',
    highlights: ['Column-free span', 'Dock-level shutters', 'Ridge monitor'],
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
    comment: 'This clearly labeled template illustrates how verified customer feedback appears. Submit a real review to add genuine comments.',
    date: '2026-12-10',
    source: 'direct',
    isDemoTemplate: true,
  },
];

const CATEGORIES = ['All', 'Residential', 'Villas', 'Apartments', 'Commercial', 'Industrial', 'Renovation'] as const;

export const PortfolioPage: React.FC<{ onToast: (title: string, msg: string) => void }> = ({ onToast }) => {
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

  const filtered = projects.filter((p) => category === 'All' || p.category === category);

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
      highlights: ['Added by user'],
      isDemoSample: false,
    };
    setProjects((prev) => [item, ...prev]);
    setExpandedId(item.id);
    setAddOpen(false);
    setNewProj({ ...newProj, name: '', location: '', description: '' });
    onToast('Project Published', `"${item.name}" added to the gallery.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 09 · Blueprint To Reality</p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            Our Projects
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
            Every entry displays its own distinct 3D building geometry plus interactive before-and-after blueprint comparison. Preloaded entries are clearly marked DEMO.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              category === c
                ? 'bg-[#087BFF] text-white border-[#087BFF]'
                : 'bg-white text-[#36567D] border-sky-200 hover:border-[#087BFF]'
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
            <div key={proj.id} className="lightning-card rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : proj.id)}
                className="w-full p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-sky-50/60 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 h-16 rounded-xl overflow-hidden border border-sky-200 shrink-0" data-cursor="inspect">
                    <ResilientImage src={proj.imageUrl} alt={proj.name} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                      <span className="text-[#087BFF] font-bold uppercase">{proj.category}</span>
                      <span className="text-[#55749B]">· {proj.completionYear}</span>
                      {proj.isDemoSample && <span className="text-amber-700 bg-amber-50 border border-amber-200 px-1.5 rounded">DEMO SAMPLE</span>}
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0B2545] truncate mt-0.5">{proj.name}</h3>
                    <p className="text-xs text-[#36567D] truncate">
                      {proj.location} · {proj.builtUpArea.toLocaleString('en-IN')} sq ft · {proj.floors} floor(s)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  {proj.estimatedCost && (
                    <div className="text-right hidden sm:block">
                      <p className="text-[10px] font-mono text-[#55749B]">Est. Cost</p>
                      <p className="font-mono text-sm font-bold text-[#087BFF]">{formatCompactINR(proj.estimatedCost)}</p>
                    </div>
                  )}
                  {expanded ? <ChevronUp className="w-5 h-5 text-[#087BFF]" /> : <ChevronDown className="w-5 h-5 text-[#55749B]" />}
                </div>
              </button>

              {expanded && (
                <div className="border-t border-sky-200 p-5 space-y-4 bg-sky-50/40">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="blueprint-frame rounded-xl overflow-hidden h-72 bg-[#08214A] relative">
                      <NeonArchitectureViewer
                        modelId={proj.modelId}
                        floors={proj.floors}
                        viewMode={compareSlider < 50 ? 'blueprint' : 'hybrid'}
                        compact
                        autoRotate
                        allowFullscreen
                      />
                      <div
                        className="pointer-events-none absolute bottom-2.5 left-3 right-3 px-3 py-1.5 rounded-lg text-[10px] font-mono text-[#8CEBFF] flex justify-between"
                        style={{ backgroundColor: 'rgba(8, 25, 58, 0.88)' }}
                      >
                        <span>3D: {proj.modelId.toUpperCase()}</span>
                        <span>{compareSlider < 50 ? 'BEFORE (Blueprint)' : 'AFTER (Hybrid)'}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="relative rounded-xl overflow-hidden border border-sky-200 h-72" data-cursor="inspect">
                        <img src={proj.imageUrl} alt={`${proj.name} completed`} className="absolute inset-0 w-full h-full object-cover" referrerPolicy="no-referrer" />
                        {proj.beforeImageUrl && (
                          <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - compareSlider}% 0 0)` }}>
                            <img src={proj.beforeImageUrl} alt={`${proj.name} blueprint`} className="absolute inset-0 w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                        )}
                        <div className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#21D4FD] shadow-[0_0_12px_#21D4FD]" style={{ left: `${compareSlider}%` }} />
                        <span className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-mono text-[#8CEBFF] bg-[#08193A]/85">BEFORE</span>
                        <span className="pointer-events-none absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-mono text-emerald-300 bg-[#08193A]/85">AFTER</span>
                      </div>
                      <input type="range" min={0} max={100} value={compareSlider} onChange={(e) => setCompareSlider(Number(e.target.value))} className="w-full accent-[#087BFF]" />
                    </div>
                  </div>

                  <p className="text-sm text-[#36567D]">{proj.description}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B2545]/55 flex items-center justify-center p-4">
          <form onSubmit={handleAddProject} className="bg-white border border-sky-200 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B2545]">Add Project</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="text-slate-500 hover:text-[#0B2545]"><X className="w-5 h-5" /></button>
            </div>
            <input required placeholder="Project name" value={newProj.name} onChange={(e) => setNewProj({ ...newProj, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-sky-200 text-sm text-[#0B2545]" />
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Location" value={newProj.location} onChange={(e) => setNewProj({ ...newProj, location: e.target.value })} className="px-3 py-2 rounded-xl border border-sky-200 text-sm text-[#0B2545]" />
              <select value={newProj.category} onChange={(e) => setNewProj({ ...newProj, category: e.target.value as PortfolioProject['category'] })} className="px-3 py-2 rounded-xl border border-sky-200 text-sm text-[#0B2545]">
                {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
              </select>
              <input type="number" placeholder="Area (sq ft)" value={newProj.builtUpArea} onChange={(e) => setNewProj({ ...newProj, builtUpArea: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-sky-200 text-sm text-[#0B2545]" />
              <select value={newProj.modelId} onChange={(e) => setNewProj({ ...newProj, modelId: e.target.value as BuildingModelId })} className="px-3 py-2 rounded-xl border border-sky-200 text-sm text-[#0B2545]">
                <option value="independent_house">Independent House</option>
                <option value="3bhk">3 BHK</option>
                <option value="duplex">Duplex</option>
                <option value="villa">Villa</option>
                <option value="apartment">Apartment</option>
                <option value="commercial">Commercial</option>
                <option value="warehouse">Warehouse</option>
              </select>
            </div>
            <textarea rows={3} placeholder="Description" value={newProj.description} onChange={(e) => setNewProj({ ...newProj, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-sky-200 text-sm text-[#0B2545]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl border border-sky-200 text-xs font-semibold text-[#36567D]">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#087BFF] text-white font-bold text-xs">Publish</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const ReviewsPage: React.FC<{ onToast: (title: string, msg: string) => void }> = ({ onToast }) => {
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [revForm, setRevForm] = useState({
    projectName: DEMO_PROJECTS[0].name,
    reviewerName: '',
    role: 'Homeowner / Client',
    rating: 5,
    comment: '',
  });

  const avgRating = useMemo(() => (reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0), [reviews]);
  const distribution = useMemo(
    () => [5, 4, 3, 2, 1].map((s) => ({ stars: `${s}★`, count: reviews.filter((r) => r.rating === s).length })),
    [reviews]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revForm.reviewerName.trim() || !revForm.comment.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        projectId: 'direct',
        projectName: revForm.projectName,
        reviewerName: revForm.reviewerName.trim(),
        role: revForm.role,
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
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 10 · Feedback &amp; Trust</p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            Reviews &amp; Ratings
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
            Direct customer submissions are kept clearly separate from external Google Reviews. No reviews are fabricated or scraped.
          </p>
        </div>
        <a
          href="https://www.google.com/maps"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-200 hover:border-[#087BFF] text-xs font-semibold text-[#087BFF] shrink-0"
        >
          <span>Open Google Reviews</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 lightning-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-hero text-4xl font-bold text-[#0B2545] tabular-nums">{avgRating.toFixed(1)}</span>
            <div>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className={`w-4 h-4 ${i <= Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                ))}
              </div>
              <p className="text-xs text-[#36567D] mt-0.5">{reviews.length} direct entry(ies) · Google API: Not Connected</p>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#cdeaff" horizontal={false} />
                <XAxis type="number" allowDecimals={false} stroke="#36567D" fontSize={11} />
                <YAxis type="category" dataKey="stars" stroke="#36567D" fontSize={11} width={32} />
                <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#087BFF' }} />
                <Bar dataKey="count" fill="#087BFF" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 lightning-card rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[#0B2545]">Submit Direct Customer Review</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={revForm.projectName} onChange={(e) => setRevForm({ ...revForm, projectName: e.target.value })} placeholder="Associated project" className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]" />
            <input required value={revForm.reviewerName} onChange={(e) => setRevForm({ ...revForm, reviewerName: e.target.value })} placeholder="Your name *" className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#36567D]">Rating:</span>
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" onClick={() => setRevForm({ ...revForm, rating: s })} aria-label={`Rate ${s} stars`}>
                <Star className={`w-5 h-5 ${s <= revForm.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
              </button>
            ))}
          </div>
          <textarea required rows={3} value={revForm.comment} onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })} placeholder="Share honest feedback…" className="w-full px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]" />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm">
            Post Direct Review
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reviews.map((r) => (
          <div key={r.id} className="lightning-card rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                ))}
              </div>
              <span className="font-mono text-[10px] text-[#55749B]">
                {r.isDemoTemplate ? 'DEMO TEMPLATE · DIRECT' : `DIRECT · ${r.date}`}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#0B2545] leading-relaxed">{r.comment}</p>
            <p className="text-[11px] font-mono text-[#087BFF]">{r.reviewerName} · {r.projectName}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WeatherPage: React.FC = () => (
  <div className="space-y-5">
    <div>
      <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 11 · Live Site Conditions</p>
      <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
        Weather Intelligence
      </h1>
      <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
        Real-time Open-Meteo forecasts translated into practical concreting, curing, crane, and worker safety guidance.
      </p>
    </div>
    <div className="vision-lab-surface rounded-2xl p-4 sm:p-6 shadow-xl">
      <WeatherModule />
    </div>
  </div>
);

const PILLARS = [
  { num: '01', title: 'Identify Visible Site Safety Hazards', bloom: 'Analyze / Evaluate', detail: 'Uses live Gemini multimodal vision to highlight PPE gaps, unguarded edges, and housekeeping risks inside site photographs.' },
  { num: '02', title: 'Examine Visible Structural Cracks', bloom: 'Analyze / Understand', detail: 'Classifies apparent crack patterns qualitatively and recommends qualified structural engineer follow-up — never invents mm widths.' },
  { num: '03', title: 'Estimate Materials, Costs & Schedules', bloom: 'Apply / Create', detail: 'Combines transparent engineering rules, editable INR unit rates, interior room scopes, and 14-stage Gantt planning.' },
  { num: '04', title: 'Communicate Through 3D Visualization', bloom: 'Create / Understand', detail: 'Renders distinct glowing wireframe, realistic, blueprint, and hybrid architectural models with floor isolation and room interiors.' },
  { num: '05', title: 'Honest Reliability & Decision Support', bloom: 'Evaluate', detail: 'Labels DEMO placeholders transparently, avoids fabricated ratings/live prices/confidence scores, and supports PDF/Excel reporting.' },
];

export const ObjectivesPage: React.FC = () => {
  const [lab, setLab] = useState<'none' | 'safety' | 'crack'>('safety');

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 12 · Academic Alignment &amp; Vision Labs</p>
        <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
          Project Objectives &amp; Performance
        </h1>
        <p className="text-sm text-[#36567D] mt-1.5 max-w-2xl">
          Five core project objectives mapped to Bloom’s Taxonomy alongside live AI Safety Inspection and Structural Crack Analysis laboratories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
        {PILLARS.map((p) => (
          <div key={p.num} className="lightning-card rounded-2xl p-4 space-y-2 flex flex-col">
            <div className="flex items-center justify-between">
              <span className="font-hero text-xl font-bold text-[#087BFF]">{p.num}</span>
              <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-indigo-50 text-[#4942D4] border border-indigo-200">{p.bloom}</span>
            </div>
            <h3 className="font-display text-sm font-bold text-[#0B2545]">{p.title}</h3>
            <p className="text-xs text-[#36567D] leading-relaxed">{p.detail}</p>
          </div>
        ))}
      </div>

      {/* Live AI Vision Labs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLab(lab === 'safety' ? 'none' : 'safety')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-bold text-xs border transition-colors ${
              lab === 'safety'
                ? 'bg-[#087BFF] text-white border-[#087BFF]'
                : 'bg-white text-[#0B2545] border-sky-200 hover:border-[#087BFF]'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Safety &amp; PPE AI Lab</span>
          </button>
          <button
            type="button"
            onClick={() => setLab(lab === 'crack' ? 'none' : 'crack')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-bold text-xs border transition-colors ${
              lab === 'crack'
                ? 'bg-[#087BFF] text-white border-[#087BFF]'
                : 'bg-white text-[#0B2545] border-sky-200 hover:border-[#087BFF]'
            }`}
          >
            <ScanLine className="w-4 h-4" />
            <span>Structural Crack AI Lab</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-700 ml-auto">
            <ShieldCheck className="w-4 h-4" />
            <span>Honest DEMO Labelling Active</span>
          </span>
        </div>

        {lab !== 'none' && (
          <div className="vision-lab-surface rounded-2xl p-4 sm:p-6 shadow-xl">
            {lab === 'safety' ? <SafetyModule /> : <CrackModule />}
          </div>
        )}
      </div>
    </div>
  );
};
