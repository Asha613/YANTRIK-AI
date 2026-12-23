import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Calculator,
  CloudSun,
  MessageSquare,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { YantrikLogo } from './YantrikLogo';
import { ArchitecturalViewer3D } from './ArchitecturalViewer3D';
import { ResilientImage } from './ui/MotionPrimitives';
import { GENERATED_IMAGES, ModuleId } from '../types/yantrik';
import { PROJECT_OBJECTIVES } from '../data/demoData';

interface LandingPageProps {
  onEnterWorkspace: (moduleId?: ModuleId) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterWorkspace }) => {
  const [heroWireframe, setHeroWireframe] = useState(true);

  return (
    <div className="min-h-screen bg-[#050A14] text-[#F4FAFF] overflow-x-clip relative">
      {/* Top Navigation Bar — clean 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-[#21D4FD]/15 bg-[#050A14]/90">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-hero font-bold tracking-wider text-[#F4FAFF] whitespace-nowrap shrink-0"
          >
            <YantrikLogo size={28} />
            <span>YANTRIK AI</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-display text-[#94A9BF]">
            <a href="#capabilities" className="hover:text-[#21D4FD] transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
            <button
              type="button"
              onClick={() => onEnterWorkspace('studio3d')}
              className="hover:text-[#21D4FD] transition-colors whitespace-nowrap shrink-0"
            >
              3D Studio
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('portfolio')}
              className="hover:text-[#21D4FD] transition-colors whitespace-nowrap shrink-0"
            >
              Portfolio
            </button>
            <a href="#objectives" className="hover:text-[#21D4FD] transition-colors whitespace-nowrap shrink-0">
              Objectives
            </a>
          </nav>

          <button
            type="button"
            onClick={() => onEnterWorkspace('dashboard')}
            className="px-4 py-2 rounded-lg bg-[#087BFF] hover:bg-[#21D4FD] text-[#050A14] font-display font-bold text-xs tracking-wide transition-colors whitespace-nowrap shrink-0 shadow-[0_0_20px_rgba(8,123,255,0.4)]"
          >
            Launch Command Center
          </button>
        </div>
      </header>

      <main id="top">
        {/* Cinematic Hero Section with REAL Interactive Three.js Wireframe Building */}
        <section className="engineering-grid border-b border-[#21D4FD]/15 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#21D4FD] mb-4">
                  Neon Blueprint · Intelligence. Engineering. Future.
                </p>
                <h1 className="font-hero text-4xl sm:text-5xl xl:text-[3.6rem] font-bold tracking-tight text-[#F4FAFF] leading-[1.08] [text-wrap:balance]">
                  BUILD THE FUTURE.
                  <span className="block text-[#21D4FD] mt-1">INTELLIGENTLY.</span>
                </h1>
                <p className="mt-5 font-ui text-base md:text-lg text-[#94A9BF] leading-relaxed max-w-xl">
                  Transforming Construction Through Artificial Intelligence, Multimodal Intelligence and Next-Generation Engineering.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('dashboard')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#087BFF] hover:bg-[#21D4FD] text-[#050A14] font-display font-bold text-sm transition-colors whitespace-nowrap shadow-[0_0_24px_rgba(8,123,255,0.45)]"
                  >
                    <span>Launch AI Command Center</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('studio3d')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#21D4FD]/50 hover:bg-[#21D4FD]/10 text-[#8CEBFF] font-display font-semibold text-sm transition-colors whitespace-nowrap"
                  >
                    <Box className="w-4 h-4" />
                    <span>Explore 3D Projects</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('demo')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-700 hover:border-[#21D4FD]/40 text-[#F4FAFF] font-display font-medium text-sm transition-colors whitespace-nowrap"
                  >
                    <span>Explore Platform</span>
                  </button>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-[#94A9BF]">
                  <span>Three.js Holographic CAD</span>
                  <span aria-hidden="true">·</span>
                  <span>Gemini Vision Lab</span>
                  <span aria-hidden="true">·</span>
                  <span>Live Weather API</span>
                  <span aria-hidden="true">·</span>
                  <span>INR Cost BOQ</span>
                </div>
              </motion.div>

              {/* Live Interactive Three.js Architectural Model */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 blueprint-frame relative rounded-xl overflow-hidden border border-[#21D4FD]/35 bg-[#050A14] min-h-[380px] lg:min-h-[460px] shadow-[0_0_40px_rgba(8,123,255,0.18)]"
              >
                <ArchitecturalViewer3D
                  modelId="office"
                  wireframe={heroWireframe}
                  showScanLine
                  autoRotate
                  interactive
                  compact
                />
                <div
                  className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#21D4FD]/25 text-xs"
                  style={{ backgroundColor: 'rgba(5, 10, 20, 0.85)' }}
                >
                  <span className="font-mono text-[#8CEBFF] truncate">
                    Drag to orbit · Scroll to zoom · Hover elements
                  </span>
                  <button
                    type="button"
                    onClick={() => setHeroWireframe((w) => !w)}
                    className="px-2.5 py-1 rounded border border-[#21D4FD]/40 text-[#21D4FD] hover:bg-[#21D4FD]/15 font-mono text-[11px] shrink-0 transition-colors"
                  >
                    {heroWireframe ? 'Solid View' : 'Wireframe'}
                  </button>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Kinetic Blueprint Ribbon */}
          <div className="border-t border-[#21D4FD]/15 py-3.5 overflow-hidden bg-[#0B1424]/70">
            <div className="flex whitespace-nowrap animate-bp-marquee font-hero text-xs tracking-[0.38em] text-[#21D4FD]/60 gap-12">
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={i} className="flex items-center gap-12">
                  <span>DESIGN.</span>
                  <span>ANALYZE.</span>
                  <span>PLAN.</span>
                  <span>BUILD.</span>
                  <span>INTELLIGENCE.</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Core Capabilities Bento */}
        <section id="capabilities" className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#21D4FD]">Command Architecture</p>
            <h2 className="mt-2 font-display text-3xl md:text-4xl font-bold text-[#F4FAFF] tracking-tight [text-wrap:balance]">
              Fifteen interconnected engineering departments.
            </h2>
            <p className="mt-3 text-[#94A9BF] leading-relaxed">
              Every module pairs clear visual controls with honest engineering logic—separating live Gemini analysis, mathematical calculations, live weather data, and labeled demonstration records.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 glow-surface rounded-xl overflow-hidden flex flex-col">
              <div className="h-56 relative overflow-hidden" data-cursor="inspect">
                <ResilientImage src={GENERATED_IMAGES.safetySite} alt="Construction engineers inspecting modular steel scaffolding" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050A14] via-transparent to-transparent" />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-display text-xl font-semibold text-[#F4FAFF]">01. AI Safety &amp; Crack Assessment Labs</h3>
                <p className="mt-2 text-sm text-[#94A9BF] leading-relaxed flex-1">
                  Upload site or concrete photographs for Gemini multimodal review with built-in contextual AI chatbots answering follow-up questions about hazards, PPE, crack patterns, and corrective actions.
                </p>
                <div className="mt-5 flex flex-wrap gap-4">
                  <button type="button" onClick={() => onEnterWorkspace('safety')} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#21D4FD] hover:text-[#8CEBFF]">
                    <span>Safety Lab</span><ArrowRight className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => onEnterWorkspace('crack')} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#21D4FD] hover:text-[#8CEBFF]">
                    <span>Crack Lab</span><ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 glow-surface rounded-xl overflow-hidden flex flex-col">
              <div className="h-56 relative overflow-hidden" data-cursor="inspect">
                <ResilientImage src={GENERATED_IMAGES.planningBlueprint} alt="Architectural structural blueprints and steel frame model" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050A14] via-transparent to-transparent" />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-display text-xl font-semibold text-[#F4FAFF]">02. Smart Planning &amp; INR BOQ</h3>
                <p className="mt-2 text-sm text-[#94A9BF] leading-relaxed flex-1">
                  Editable INR material quantities, transparent formulas, Gantt/Kanban/Calendar/Timeline scheduling, and AI schedule recommendations.
                </p>
                <button type="button" onClick={() => onEnterWorkspace('planner')} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#21D4FD] hover:text-[#8CEBFF] self-start">
                  <span>Open Smart Planner</span><ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-12 glow-surface rounded-xl p-6 md:p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { icon: Box, title: '3D Architecture Studio', desc: 'Explore 6 holographic Three.js buildings with floor isolation, exploded layers, and structural highlights.', id: 'studio3d' as ModuleId },
                  { icon: CloudSun, title: 'Live Weather Intelligence', desc: 'Real Open-Meteo forecasts with construction advice for concreting, curing, painting, and crane wind limits.', id: 'weather' as ModuleId },
                  { icon: Sparkles, title: 'Multimodal AI Studio', desc: 'Combine site photos, text prompts, and structured measurements in one unified Gemini workflow.', id: 'multimodal' as ModuleId },
                  { icon: ShieldCheck, title: 'Project Portfolio & Reviews', desc: 'Our Engineering Legacy gallery with 3D previews and honest client feedback submission.', id: 'portfolio' as ModuleId },
                  { icon: Calculator, title: 'Real Estate & Calculators', desc: 'Indicative property assessment plus 11 everyday civil engineering volume and quantity calculators.', id: 'property' as ModuleId },
                  { icon: MessageSquare, title: 'Floating AI Copilot', desc: 'Context-aware assistant accessible from any page inside the Command Center.', id: 'copilot' as ModuleId },
                  { icon: ScanLine, title: 'Site Diary & Risk Rules', desc: 'Daily construction logs and auditable budget/schedule/safety rule alerts.', id: 'monitoring' as ModuleId },
                ].map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => onEnterWorkspace(item.id)}
                    className="text-left group flex items-start gap-3.5 py-2"
                  >
                    <item.icon className="w-5 h-5 text-[#21D4FD] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-display text-sm font-semibold text-[#F4FAFF] group-hover:text-[#21D4FD] transition-colors">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#94A9BF] mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Objectives */}
        <section id="objectives" className="max-w-7xl mx-auto px-6 py-16 border-t border-[#21D4FD]/15">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#21D4FD]">Engineering Outcomes</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#F4FAFF]">Five Core Project Objectives</h2>
            </div>
            <button type="button" onClick={() => onEnterWorkspace('objectives')} className="text-sm font-medium text-[#21D4FD] hover:text-[#8CEBFF] inline-flex items-center gap-1.5">
              <span>Evaluation Matrix</span><ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-[#21D4FD]/12 border-y border-[#21D4FD]/12">
            {PROJECT_OBJECTIVES.map((obj) => (
              <div key={obj.number} className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline">
                <span className="md:col-span-2 text-xs font-mono text-[#21D4FD]">{obj.number}</span>
                <h3 className="md:col-span-4 font-display text-base font-semibold text-[#F4FAFF]">{obj.title}</h3>
                <p className="md:col-span-6 text-sm text-[#94A9BF] leading-relaxed">{obj.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#21D4FD]/15 py-9 px-6 bg-[#040811]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#94A9BF]">
          <div className="flex items-center gap-2.5 font-hero font-bold text-[#F4FAFF]">
            <YantrikLogo size={22} />
            <span>YANTRIK AI</span>
            <span className="text-[#21D4FD]/40">·</span>
            <span className="font-sans font-normal text-[#94A9BF]">Intelligence. Engineering. Future.</span>
          </div>
          <p>AI analysis supports human judgment and never replaces licensed structural or safety engineers.</p>
        </div>
      </footer>
    </div>
  );
};
