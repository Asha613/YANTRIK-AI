import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { ModuleHeader } from '../ui/MotionPrimitives';
import { PROJECT_OBJECTIVES } from '../../data/demoData';

const EVALUATION_MATRIX = [
  { area: 'Project & Task Persistence', check: 'Create, edit, delete, reload verification', status: 'Firestore + Local Demo Fallback' },
  { area: 'Safety Image Screening', check: 'Handles cropped photos, non-image rejection & missing API key honestly', status: 'Honest Error + Demo Toggle' },
  { area: 'Crack Screening Limits', check: 'Blocks fabricated crack mm/depth measurements; displays engineer notice', status: 'Constrained Prompt + Disclaimer' },
  { area: 'BOQ Formula Auditing', check: 'Every row shows formula note; INR rates editable live', status: '100% Deterministic Math' },
  { area: 'Document Parsing', check: 'PDF native multimodal, Word via mammoth, Excel/CSV via xlsx', status: 'Zero Fabricated Clauses' },
  { area: 'Security Rules Verification', check: '12 Dirty Dozen attack cases documented; ESLint rules check clean', status: 'ESLint Passed & Deployed' },
];

export const ObjectivesModule: React.FC = () => {
  return (
    <div>
      <ModuleHeader
        title="Project Objectives & Outcomes"
        description="Structured academic and engineering overview showing how YANTRIK AI fulfills all five official project objectives, including transparent system evaluation and limitations."
      />

      <div className="space-y-5 mb-10">
        {PROJECT_OBJECTIVES.map((obj) => (
          <div key={obj.number} className="glow-surface rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-3">
              <p className="font-mono text-xs text-cyan-400">{obj.number}</p>
              <h2 className="font-display text-xl font-semibold text-white mt-1">{obj.title}</h2>
            </div>
            <div className="lg:col-span-6 space-y-2">
              <p className="text-sm text-slate-300 leading-relaxed">{obj.description}</p>
              <p className="text-xs text-slate-400">
                Connected modules: <span className="text-slate-200">{obj.modules.join(' · ')}</span>
              </p>
            </div>
            <div className="lg:col-span-3 rounded-lg bg-[#071122] border border-slate-800 p-3.5">
              <p className="text-xs text-lime-300 font-medium mb-1">Key Outcome</p>
              <p className="text-xs text-slate-300 leading-relaxed">{obj.outcome}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Objective 5: Evaluation & Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 glow-surface rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800/80">
            <h2 className="font-display text-base font-semibold text-white">Functional Testing &amp; Validation Matrix</h2>
          </div>
          <div className="divide-y divide-slate-800/60">
            {EVALUATION_MATRIX.map((row) => (
              <div key={row.area} className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-medium text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0" />
                    <span>{row.area}</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 pl-6">{row.check}</p>
                </div>
                <span className="text-xs font-mono text-cyan-300 pl-6 sm:pl-0 shrink-0">{row.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 glow-surface rounded-xl p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-300" />
            <span>Known AI Limitations</span>
          </h2>
          <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
            <li>Single photographs cannot reveal hidden defects, internal rebar rust, soil bearing capacity, or exact crack depth.</li>
            <li>Cost and BOQ figures use Indian thumb-rule averages and require local contractor quotations before procurement.</li>
            <li>Property assessments are indicative only and never replace licensed valuations or legal title reviews.</li>
            <li>Live multimodal analysis requires a valid server-side Gemini API key; demo samples are always explicitly labeled.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
