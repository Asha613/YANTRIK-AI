import React, { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  Paperclip,
  Send,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader } from '../ui/MotionPrimitives';
import { GENERATED_IMAGES } from '../../types/yantrik';
import { formatINR } from '../../lib/calculations';

interface Preset {
  id: string;
  label: string;
  description: string;
  prompt: string;
  imageHint?: string;
}

const PRESETS: Preset[] = [
  {
    id: 'site-cost',
    label: 'Site Photo + Cost Check',
    description: 'Pair a site snapshot with project budget specs to spot scope or cost risks.',
    prompt:
      'Review this project context and any attached image/document. Identify visible progress cues, potential cost overrun triggers in INR, and list the top 4 immediate questions the project manager should verify on site.',
    imageHint: GENERATED_IMAGES.demoOverview,
  },
  {
    id: 'crack-maintenance',
    label: 'Surface Condition + Maintenance Plan',
    description: 'Examine a concrete photo with structured building specs for next inspection steps.',
    prompt:
      'Based on the attached surface photo and project details, outline a cautious preliminary inspection checklist and maintenance steps. Do not invent crack width/depth measurements or certify structural safety.',
    imageHint: GENERATED_IMAGES.crackConcrete,
  },
  {
    id: 'brief-schedule',
    label: 'Project Brief + Schedule Risks',
    description: 'Analyze a specification document alongside current schedule progress.',
    prompt:
      'Analyze the attached brief or spreadsheet alongside the selected project metadata. Highlight schedule bottlenecks, missing prerequisites, and recommended milestone sequencing.',
    imageHint: GENERATED_IMAGES.planningBlueprint,
  },
  {
    id: 'safety-toolbox',
    label: 'PPE Photo + Toolbox Talk',
    description: 'Generate a beginner-friendly morning safety briefing tailored to the site.',
    prompt:
      'Using the attached site photo and project details, write a short 5-minute morning toolbox talk covering PPE essentials, housekeeping, and fall protection reminders. State clearly what is and is not visible.',
    imageHint: GENERATED_IMAGES.safetySite,
  },
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export const MultimodalStudioModule: React.FC = () => {
  const { projects, tasks, safetyInspections, crackInspections, estimates, pushToast } = useWorkspace();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [includeTasks, setIncludeTasks] = useState(true);
  const [includeInspections, setIncludeInspections] = useState(true);
  const [includeEstimates, setIncludeEstimates] = useState(true);
  const [prompt, setPrompt] = useState(PRESETS[0].prompt);
  const [attachment, setAttachment] = useState<{
    name: string;
    mimeType: string;
    data: string;
    isImage: boolean;
  } | null>(null);
  const [running, setRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [responseMd, setResponseMd] = useState<string>('');
  const [lastRunMeta, setLastRunMeta] = useState<{ project: string; attachment?: string; time: string } | null>(null);

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  const handleFilePick = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      pushToast('File Too Large', 'Please choose a file under 10 MB.', 'warning');
      return;
    }
    try {
      const data = await fileToDataUrl(file);
      const isImage = file.type.startsWith('image/');
      setAttachment({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        data,
        isImage,
      });
      setErrorMsg(null);
    } catch {
      pushToast('Read Failed', 'Unable to read the selected file.', 'error');
    }
  };

  const buildStructuredContext = () => {
    if (!selectedProject) return 'No active project selected.';
    const lines: string[] = [
      `Project: ${selectedProject.name} (${selectedProject.isDemo ? 'DEMO DATA' : 'User Project'})`,
      `Type: ${selectedProject.projectType} | Status: ${selectedProject.status} | Progress: ${selectedProject.progress}%`,
      `Location: ${selectedProject.location} | Built-up Area: ${selectedProject.builtUpArea} sq ft | Floors: ${selectedProject.floors}`,
      `Budget: Estimated ${formatINR(selectedProject.estimatedCost)} | Actual ${formatINR(selectedProject.actualCost)}`,
      `Timeline: ${selectedProject.startDate} to ${selectedProject.endDate}`,
    ];
    if (selectedProject.description) {
      lines.push(`Description: ${selectedProject.description}`);
    }
    if (includeTasks) {
      const projTasks = tasks.filter((t) => t.projectId === selectedProject.id);
      if (projTasks.length) {
        lines.push(
          `Tasks (${projTasks.length}): ` +
            projTasks
              .slice(0, 8)
              .map((t) => `${t.title} [${t.status}, ${t.progress}%, due ${t.endDate}]`)
              .join('; ')
        );
      }
    }
    if (includeInspections) {
      const sCount = safetyInspections.filter((s) => s.projectId === selectedProject.id);
      const cCount = crackInspections.filter((c) => c.projectId === selectedProject.id);
      if (sCount.length) {
        lines.push(
          `Safety Checks (${sCount.length}): ` +
            sCount
              .slice(0, 4)
              .map((s) => `${s.title} (${s.overallSeverity}, ${s.sourceMode.toUpperCase()})`)
              .join('; ')
        );
      }
      if (cCount.length) {
        lines.push(
          `Crack Screenings (${cCount.length}): ` +
            cCount
              .slice(0, 4)
              .map((c) => `${c.crackPattern} on ${c.elementType} (${c.visualSeverity}, ${c.sourceMode.toUpperCase()})`)
              .join('; ')
        );
      }
    }
    if (includeEstimates) {
      const projEst = estimates.filter((e) => e.projectId === selectedProject.id);
      if (projEst.length) {
        lines.push(
          `BOQ Estimates (${projEst.length}): ` +
            projEst
              .slice(0, 3)
              .map((e) => `${e.name} = ${formatINR(e.grandTotal)} (${e.qualityLevel})`)
              .join('; ')
        );
      }
    }
    return lines.join('\n');
  };

  const handleRunAnalysis = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      pushToast('Prompt Required', 'Enter a question or instruction for Gemini.', 'warning');
      return;
    }
    setRunning(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          projectContext: buildStructuredContext(),
          attachment: attachment
            ? {
                name: attachment.name,
                mimeType: attachment.mimeType,
                data: attachment.data,
              }
            : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Multimodal AI request failed.');
        pushToast('AI Notice', data.error || 'Unable to process request.', 'warning');
        return;
      }
      setResponseMd(data.reply || '');
      setLastRunMeta({
        project: selectedProject?.name || 'General Workspace',
        attachment: attachment?.name,
        time: new Date().toLocaleTimeString(),
      });
    } catch {
      setErrorMsg('Network error reaching the multimodal AI endpoint.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Multimodal AI Studio"
        description="Combine construction images or documents, natural-language prompts, and structured workspace project records inside one unified Gemini workspace."
      />

      {/* Quick Presets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              setPrompt(preset.prompt);
              setErrorMsg(null);
            }}
            className="text-left rounded-xl border border-cyan-500/20 bg-[#0B1424]/80 hover:border-[#21D4FD]/60 hover:bg-[#0B1424] p-4 transition-all group"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-mono text-[#21D4FD]">PRESET</span>
              <Sparkles className="w-3.5 h-3.5 text-[#8CEBFF] opacity-70 group-hover:opacity-100" />
            </div>
            <p className="text-sm font-semibold text-white">{preset.label}</p>
            <p className="text-xs text-[#94A9BF] mt-1 leading-relaxed">{preset.description}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs Panel */}
        <div className="lg:col-span-5 space-y-5">
          {/* Structured Data Context */}
          <div className="glow-surface rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Layers className="w-4 h-4 text-[#21D4FD]" />
              <span>1. Structured Project Specs</span>
            </div>
            <label className="block">
              <span className="text-xs text-[#94A9BF]">Target Project</span>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white focus:border-[#21D4FD] focus:outline-none"
              >
                {projects.length === 0 && <option value="">No projects yet</option>}
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.isDemo ? '(DEMO)' : ''}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#050A14]/60 px-2.5 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTasks}
                  onChange={(e) => setIncludeTasks(e.target.checked)}
                  className="accent-[#087BFF]"
                />
                <span className="text-slate-200">Tasks</span>
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#050A14]/60 px-2.5 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeInspections}
                  onChange={(e) => setIncludeInspections(e.target.checked)}
                  className="accent-[#087BFF]"
                />
                <span className="text-slate-200">Inspections</span>
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#050A14]/60 px-2.5 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeEstimates}
                  onChange={(e) => setIncludeEstimates(e.target.checked)}
                  className="accent-[#087BFF]"
                />
                <span className="text-slate-200">BOQ Costs</span>
              </label>
            </div>
            {selectedProject && (
              <div className="rounded-lg border border-cyan-500/15 bg-[#050A14]/70 p-3 text-xs font-mono text-[#94A9BF] space-y-1">
                <p className="text-[#8CEBFF]">{selectedProject.location} · {selectedProject.projectType}</p>
                <p>Area: {selectedProject.builtUpArea.toLocaleString()} sq ft · {selectedProject.floors} floors</p>
                <p>Budget: {formatINR(selectedProject.estimatedCost)} · Progress: {selectedProject.progress}%</p>
              </div>
            )}
          </div>

          {/* Image / Document Upload */}
          <div className="glow-surface rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-white">
                <Paperclip className="w-4 h-4 text-[#21D4FD]" />
                <span>2. Image or Document (Optional)</span>
              </span>
              {attachment && (
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="text-xs text-rose-300 hover:text-rose-200 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
            </div>
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFilePick(e.dataTransfer.files?.[0]);
              }}
              data-cursor="inspect"
              className="rounded-xl border-2 border-dashed border-slate-700 hover:border-[#21D4FD]/60 bg-[#050A14]/70 p-4 cursor-pointer transition-colors text-center"
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf,.docx,.xlsx,.xls,.csv,.txt"
                className="hidden"
                onChange={(e) => handleFilePick(e.target.files?.[0])}
              />
              {attachment ? (
                <div className="space-y-2">
                  {attachment.isImage ? (
                    <img
                      src={attachment.data}
                      alt={attachment.name}
                      className="w-full h-36 object-cover rounded-lg border border-cyan-500/20"
                    />
                  ) : (
                    <FileText className="w-8 h-8 text-[#21D4FD] mx-auto" />
                  )}
                  <p className="text-xs text-white font-medium truncate">{attachment.name}</p>
                </div>
              ) : (
                <div className="py-4">
                  <UploadCloud className="w-8 h-8 text-[#21D4FD] mx-auto mb-2" />
                  <p className="text-xs font-medium text-white">Drop image, PDF, DOCX, XLSX, CSV, or TXT</p>
                  <p className="text-[11px] text-[#94A9BF] mt-1">Up to 10 MB · sent securely to Gemini server</p>
                </div>
              )}
            </div>
          </div>

          {/* Prompt */}
          <div className="glow-surface rounded-xl p-5 space-y-3">
            <span className="flex items-center gap-2 text-sm font-semibold text-white">
              <ImageIcon className="w-4 h-4 text-[#21D4FD]" />
              <span>3. Natural-Language Prompt</span>
            </span>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask anything combining your photo/file and selected project data…"
              className="w-full px-3 py-2.5 rounded-lg bg-[#050A14] border border-slate-700 text-sm text-white focus:border-[#21D4FD] focus:outline-none leading-relaxed"
            />
            {errorMsg && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 leading-relaxed">
                {errorMsg}
              </div>
            )}
            <button
              type="button"
              onClick={handleRunAnalysis}
              disabled={running}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#087BFF] to-[#21D4FD] hover:brightness-110 disabled:opacity-50 text-[#050A14] font-semibold text-sm transition-all"
            >
              {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{running ? 'Running Multimodal Synthesis…' : 'Run Gemini Synthesis'}</span>
            </button>
          </div>
        </div>

        {/* Right Output Panel */}
        <div className="lg:col-span-7">
          <div className="glow-surface rounded-xl p-6 min-h-[540px] flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800/80 mb-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">Synthesis Output</h2>
                <p className="text-xs text-[#94A9BF] mt-0.5">
                  {lastRunMeta
                    ? `${lastRunMeta.project}${lastRunMeta.attachment ? ` · ${lastRunMeta.attachment}` : ''} · ${lastRunMeta.time}`
                    : 'Combines all selected modalities into a single structured engineering response.'}
                </p>
              </div>
              <span className="text-[11px] font-mono text-[#8CEBFF]">INR (₹) DEFAULT</span>
            </div>

            {running ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
                <Loader2 className="w-10 h-10 text-[#21D4FD] animate-spin mb-3" />
                <p className="text-sm font-medium text-white">Gemini is synthesizing text, media, and project data…</p>
                <p className="text-xs text-[#94A9BF] mt-1">No invented figures or fake safety certifications.</p>
              </div>
            ) : responseMd ? (
              <div className="yantrik-md text-sm overflow-x-auto">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{responseMd}</ReactMarkdown>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-16 px-6">
                <Sparkles className="w-10 h-10 text-[#21D4FD]/60 mb-3" />
                <p className="text-sm font-medium text-white">Ready for Multimodal Analysis</p>
                <p className="text-xs text-[#94A9BF] mt-2 max-w-md leading-relaxed">
                  Select a project on the left, optionally attach a construction photo, PDF, DOCX, or spreadsheet, pick a preset or type your own prompt, and run Gemini synthesis.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
