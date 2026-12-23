import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ModuleHeader, ResilientImage } from '../ui/MotionPrimitives';
import { GENERATED_IMAGES, ModuleId } from '../../types/yantrik';

interface DemoItem {
  num: string;
  title: string;
  moduleId: ModuleId;
  summary: string;
  whatYouSee: string;
  label: string;
}

const DEMO_SCENARIOS: DemoItem[] = [
  {
    num: '01',
    title: 'Construction Safety Analysis',
    moduleId: 'safety',
    summary: 'Inspect a site scaffolding walkthrough photo showing PPE checks, debris hazards, and corrective steps.',
    whatYouSee: 'Click “Load Demo Inspection” inside Safety Intelligence or upload your own construction photo.',
    label: 'DEMO SAMPLE / LIVE GEMINI',
  },
  {
    num: '02',
    title: 'Structural Crack Observation',
    moduleId: 'crack',
    summary: 'Examine a diagonal reinforced concrete beam-column joint crack and spalling surface.',
    whatYouSee: 'Shows pattern classification, possible factors, and licensed engineer escalation notice.',
    label: 'DEMO SAMPLE / LIVE GEMINI',
  },
  {
    num: '03',
    title: 'Material Estimation (BOQ)',
    moduleId: 'estimation',
    summary: 'Calculate cement, sand, steel, aggregates, bricks, finishing, labour, and transport in INR.',
    whatYouSee: 'Edit rates live, see transparent formulas, and download branded PDF or Excel BOQ.',
    label: 'LIVE MATH CALCULATION',
  },
  {
    num: '04',
    title: 'Construction Budget Tracking',
    moduleId: 'dashboard',
    summary: 'Compare total estimated cost against actual expenditure and remaining project budget.',
    whatYouSee: 'Interactive Recharts budget-vs-actual bars and animated executive KPI counters.',
    label: 'DEMO DATA / CLOUD SYNC',
  },
  {
    num: '05',
    title: 'Smart Project Scheduling',
    moduleId: 'planner',
    summary: 'Explore delayed critical path tasks, dependencies, and four interactive schedule views.',
    whatYouSee: 'Switch between Gantt Chart, Kanban Board, Calendar, and Progress Timeline.',
    label: 'INTERACTIVE + AI ADVICE',
  },
  {
    num: '06',
    title: 'YANTRIK AI Copilot',
    moduleId: 'copilot',
    summary: 'Ask natural questions about project delays, budgets, estimates, or attached site photos.',
    whatYouSee: 'Multimodal chat grounded in your actual workspace project records.',
    label: 'LIVE GEMINI AI',
  },
  {
    num: '07',
    title: 'Construction Progress & Diary',
    moduleId: 'monitoring',
    summary: 'Review daily workforce logs, material deliveries, completed work, and delay entries.',
    whatYouSee: 'Add a daily site log and optionally summarize it with Gemini AI.',
    label: 'DEMO DATA / CLOUD SYNC',
  },
  {
    num: '08',
    title: 'Branded Report Generation',
    moduleId: 'reports',
    summary: 'Export presentation-ready PDF and Excel reports across 8 construction categories.',
    whatYouSee: 'One-click downloadable files formatted with YANTRIK AI headers.',
    label: 'REAL CLIENT EXPORT',
  },
];

export const DemoCenterModule: React.FC<{ onNavigate: (m: ModuleId) => void }> = ({ onNavigate }) => {
  return (
    <div>
      <ModuleHeader
        title="Demonstration Center"
        description="Explore all 8 guided YANTRIK AI workflows immediately without any setup. Sample results are clearly labeled DEMO DATA, while math calculations and exports run live."
      />

      <div className="relative rounded-2xl overflow-hidden border border-slate-800 h-56 mb-8">
        <ResilientImage src={GENERATED_IMAGES.demoOverview} alt="Aerial construction site demonstration banner" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050B16]/95 via-[#050B16]/70 to-transparent flex items-center p-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-lime-300">Zero-Configuration Walkthrough</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white mt-1">
              Ready to demonstrate in under two minutes.
            </h2>
            <p className="text-sm text-slate-300 mt-2">
              Pick any card below to jump directly into the live module with sample records preloaded.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {DEMO_SCENARIOS.map((item) => (
          <button
            key={item.num}
            type="button"
            onClick={() => onNavigate(item.moduleId)}
            className="text-left glow-surface rounded-xl p-5 flex flex-col justify-between gap-4 group"
          >
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-mono text-cyan-400">{item.num}</span>
                <span className="text-[11px] text-slate-400">{item.label}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-white group-hover:text-cyan-300 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{item.summary}</p>
              <p className="text-[11px] text-slate-500 mt-2">{item.whatYouSee}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300">
              <span>Launch Workflow</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
