import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, ScanLine, ShieldCheck } from 'lucide-react';
import { SafetyModule } from '../modules/SafetyModule';
import { CrackModule } from '../modules/CrackModule';

const PILLARS = [
  {
    num: '01',
    bloom: 'Understand',
    title: 'Understand Construction Requirements',
    summary: 'Structures construction workflows, plot specifications, budgets, safety rules, and multimodal project goals into one beginner-friendly workspace.',
    target: 'select-project',
    cta: 'Open Project Selection',
  },
  {
    num: '02',
    bloom: 'Analyze',
    title: 'Analyze Construction Images',
    summary: 'Inspects site photographs for visible PPE & scaffolding hazards and screens concrete surfaces for visible crack patterns using Gemini vision.',
    target: 'vision-lab',
    cta: 'Launch Live Vision Lab',
  },
  {
    num: '03',
    bloom: 'Apply',
    title: 'Develop Intelligent Planning Solutions',
    summary: 'Applies engineering quantity formulas, INR cost estimation, property basics, and personalized 14-stage construction scheduling.',
    target: 'planning',
    cta: 'View Construction Plan',
  },
  {
    num: '04',
    bloom: 'Create',
    title: 'Design Multimodal AI Solutions',
    summary: 'Combines 3D holographic models, uploaded site images, natural-language chat, voice input/playback, and structured project specs inside one AI Assistant.',
    target: 'design-3d',
    cta: 'Explore 3D & AI Studio',
  },
  {
    num: '05',
    bloom: 'Evaluate',
    title: 'Evaluate System Performance',
    summary: 'Tracks functional checks, honest AI output guardrails (no fake measurements or confidence scores), WebGL fallbacks, and responsive layout reliability.',
    target: 'eval-checks',
    cta: 'View System Checks',
  },
];

const RELIABILITY_CHECKS = [
  { label: 'No fake confidence scores or invented crack mm/depth measurements', ok: true },
  { label: 'Server-side Gemini API routing (no API keys exposed in browser)', ok: true },
  { label: 'WebGL fallback guard when hardware acceleration is unavailable', ok: true },
  { label: 'Clearly labeled DEMO data across sample projects, rates & templates', ok: true },
  { label: 'Mobile-friendly touch cursor disabling & prefers-reduced-motion support', ok: true },
  { label: 'Real-time Open-Meteo weather API with honest error messaging', ok: true },
];

export const PillarsSection: React.FC<{ onJump: (sectionId: string) => void; onOpenAI: () => void }> = ({
  onJump,
  onOpenAI,
}) => {
  const [labOpen, setLabOpen] = useState<'none' | 'safety' | 'crack'>('none');

  return (
    <section id="pillars" className="scroll-mt-24 py-14 sm:py-16 border-t border-cyan-500/15 space-y-10">
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-[#21D4FD] uppercase mb-2">
          Core Academic Identity &amp; Bloom&apos;s Taxonomy
        </p>
        <h2 className="font-hero text-2xl sm:text-4xl font-bold text-[#F4FAFF] tracking-wide">
          THE FIVE INTELLIGENT PILLARS OF YANTRIK AI
        </h2>
        <p className="text-sm text-[#94A9BF] mt-2 max-w-2xl">
          Every module on this page maps directly to our five project objectives and Bloom&apos;s Taxonomy levels.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {PILLARS.map((p) => (
          <div key={p.num} className="glow-surface rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between text-[11px] font-mono mb-3">
                <span className="text-[#21D4FD]">PILLAR {p.num}</span>
                <span className="px-2 py-0.5 rounded bg-[#087BFF]/20 border border-[#21D4FD]/30 text-[#8CEBFF]">
                  {p.bloom}
                </span>
              </div>
              <h3 className="font-display text-sm font-semibold text-white leading-snug">{p.title}</h3>
              <p className="text-xs text-[#94A9BF] mt-2 leading-relaxed">{p.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (p.target === 'vision-lab') {
                  setLabOpen('safety');
                  window.setTimeout(() => document.getElementById('vision-lab')?.scrollIntoView({ behavior: 'smooth' }), 60);
                } else if (p.target === 'design-3d') {
                  onJump('design-3d');
                } else if (p.target === 'eval-checks') {
                  document.getElementById('eval-checks')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  onJump(p.target);
                }
              }}
              className="text-left font-mono text-[11px] text-[#21D4FD] hover:text-white transition-colors"
            >
              {p.cta} →
            </button>
          </div>
        ))}
      </div>

      {/* Preserved Live AI Image Analysis Lab (Pillar 2 — reusing existing SafetyModule & CrackModule) */}
      <div id="vision-lab" className="scroll-mt-24 glow-surface rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#21D4FD]">PILLAR 02 · LIVE MULTIMODAL VISION LAB</p>
            <h3 className="font-display text-lg font-semibold text-white mt-0.5">
              Construction Safety &amp; Crack Inspection Tools
            </h3>
            <p className="text-xs text-[#94A9BF] mt-1">
              Expand either tool below to upload construction site or concrete surface photos for live Gemini inspection (or clearly labeled demo walkthroughs).
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLabOpen(labOpen === 'safety' ? 'none' : 'safety')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                labOpen === 'safety' ? 'bg-[#21D4FD] text-[#050A14] border-[#21D4FD]' : 'bg-[#050A14] border-slate-700 text-[#8CEBFF] hover:border-[#21D4FD]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Safety AI</span>
              {labOpen === 'safety' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setLabOpen(labOpen === 'crack' ? 'none' : 'crack')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                labOpen === 'crack' ? 'bg-[#21D4FD] text-[#050A14] border-[#21D4FD]' : 'bg-[#050A14] border-slate-700 text-[#8CEBFF] hover:border-[#21D4FD]'
              }`}
            >
              <ScanLine className="w-4 h-4" />
              <span>Crack Lab</span>
              {labOpen === 'crack' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {labOpen === 'safety' && (
          <div className="pt-4 border-t border-slate-800">
            <SafetyModule />
          </div>
        )}
        {labOpen === 'crack' && (
          <div className="pt-4 border-t border-slate-800">
            <CrackModule />
          </div>
        )}
      </div>

      {/* Pillar 5 Evaluation Summary */}
      <div id="eval-checks" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 glow-surface rounded-2xl p-6">
          <h3 className="font-display text-base font-semibold text-white mb-4">
            Pillar 05 — Reliability &amp; Honest AI Guardrails
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {RELIABILITY_CHECKS.map((chk) => (
              <div key={chk.label} className="flex items-start gap-2 text-slate-300 bg-[#050A14]/70 border border-slate-800 rounded-lg p-3">
                <CheckCircle2 className="w-4 h-4 text-[#39D98A] shrink-0 mt-0.5" />
                <span>{chk.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 glow-surface rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#21D4FD]">PERSISTENT ASSISTANT</p>
            <h3 className="font-display text-lg font-semibold text-white mt-1">
              Have a question about your building?
            </h3>
            <p className="text-xs text-[#94A9BF] mt-2 leading-relaxed">
              Click the glowing electric-blue orb in the bottom-right corner anytime to chat with YANTRIK AI Assistant using text, images, voice input, and audio playback.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAI}
            className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#21D4FD] text-[#050A14] font-display font-bold text-xs hover:brightness-110 transition-all"
          >
            Open YANTRIK AI Assistant
          </button>
        </div>
      </div>
    </section>
  );
};
