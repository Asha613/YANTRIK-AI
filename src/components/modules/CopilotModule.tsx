import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Loader2, Paperclip, Send, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader } from '../ui/MotionPrimitives';
import { formatCompactINR } from '../../lib/calculations';

const SUGGESTED_PROMPTS = [
  'Explain my project’s current budget status.',
  'Which construction tasks are delayed?',
  'Estimate materials for a 2,000 sq. ft. house in INR.',
  'Generate a weekly progress summary for my portfolio.',
  'What safety issues should supervisors check on scaffolding?',
  'How do I tell if a concrete crack needs an engineer?',
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read attachment.'));
    reader.readAsDataURL(file);
  });
}

export const CopilotModule: React.FC = () => {
  const {
    projects,
    tasks,
    safetyInspections,
    crackInspections,
    copilotMessages,
    addCopilotMessage,
    pushToast,
  } = useWorkspace();

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [attachment, setAttachment] = useState<{ name: string; mimeType: string; data: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [copilotMessages.length, sending]);

  const buildProjectContext = () => {
    const projLines = projects.map(
      (p) =>
        `- ${p.name} (${p.status}, ${p.progress}% done, Est: ${formatCompactINR(p.estimatedCost)}, Spent: ${formatCompactINR(p.actualCost)}, Area: ${p.builtUpArea} sq. ft., ${p.isDemo ? 'DEMO DATA' : 'User Record'})`
    );
    const delayedLines = tasks
      .filter((t) => t.status === 'Delayed')
      .map((t) => `- ${t.title} (${t.phase}, due ${t.endDate}, progress ${t.progress}%)`);
    const safetyCount = safetyInspections.reduce((s, i) => s + i.findings.length, 0);
    const crackCount = crackInspections.length;

    return [
      `Projects (${projects.length}):`,
      projLines.join('\n') || 'None yet.',
      `Delayed Tasks (${delayedLines.length}):`,
      delayedLines.join('\n') || 'None.',
      `Safety findings logged: ${safetyCount}. Crack inspections logged: ${crackCount}.`,
    ].join('\n');
  };

  const handleAttach = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      pushToast('File Too Large', 'Please attach files under 10 MB.', 'warning');
      return;
    }
    const data = await fileToDataUrl(file);
    setAttachment({ name: file.name, mimeType: file.type || 'application/octet-stream', data });
  };

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || sending) return;
    setSending(true);
    setInput('');
    const currentAttachment = attachment;
    setAttachment(null);

    await addCopilotMessage({
      projectId: projects[0]?.id || 'general',
      role: 'user',
      text,
      attachmentName: currentAttachment?.name || '',
    });

    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: copilotMessages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          projectContext: buildProjectContext(),
          attachment: currentAttachment || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        await addCopilotMessage({
          projectId: projects[0]?.id || 'general',
          role: 'assistant',
          text: `Unable to reach Gemini right now: ${data.error || 'Please check server configuration.'}`,
        });
      } else {
        await addCopilotMessage({
          projectId: projects[0]?.id || 'general',
          role: 'assistant',
          text: data.reply,
        });
      }
    } catch {
      await addCopilotMessage({
        projectId: projects[0]?.id || 'general',
        role: 'assistant',
        text: 'Network error while sending your message to YANTRIK AI Copilot.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[580px]">
      <ModuleHeader
        title="YANTRIK AI Copilot"
        description="Ask construction questions in plain English, attach photographs or supported documents (PDF, DOCX, XLSX, CSV, TXT), and get answers grounded in your actual workspace project data."
      />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-0">
        {/* Chat Stream */}
        <div className="lg:col-span-8 glow-surface rounded-xl flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {copilotMessages.length === 0 ? (
              <div className="py-10 text-center max-w-lg mx-auto">
                <h2 className="font-display text-xl font-semibold text-white">Ask YANTRIK AI Copilot</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Your live project metrics, delayed tasks, and safety/crack logs are automatically shared as context so answers stay accurate.
                </p>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                  {SUGGESTED_PROMPTS.slice(0, 4).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleSend(p)}
                      className="p-3 rounded-lg border border-slate-800 hover:border-cyan-500/50 bg-[#071122] text-xs text-slate-200 transition-colors"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              copilotMessages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-cyan-500/20 border border-cyan-500/40 text-white'
                        : 'bg-[#071122] border border-slate-800 text-slate-200'
                    }`}
                  >
                    {msg.attachmentName && (
                      <p className="text-[11px] text-cyan-300 mb-1.5 font-mono">Attached: {msg.attachmentName}</p>
                    )}
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-invert prose-sm max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5 prose-headings:text-white prose-strong:text-cyan-200">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    )}
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="flex justify-start">
                <div className="rounded-xl bg-[#071122] border border-slate-800 px-4 py-3 flex items-center gap-2 text-xs text-cyan-300">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>YANTRIK AI Copilot is thinking…</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <div className="p-4 border-t border-slate-800/80 bg-[#060E1C]">
            {attachment && (
              <div className="mb-2 inline-flex items-center gap-2 text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1 rounded-md">
                <span className="truncate max-w-[240px]">{attachment.name}</span>
                <button type="button" onClick={() => setAttachment(null)} aria-label="Remove attachment">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf,.docx,.xlsx,.xls,.csv,.txt"
                className="hidden"
                onChange={(e) => handleAttach(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="p-2.5 rounded-lg border border-slate-700 hover:border-cyan-500/60 text-slate-300 hover:text-white transition-colors shrink-0"
                aria-label="Attach photo or document"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about costs, safety, concrete cracks, schedules, or an attached file…"
                className="flex-1 px-4 py-2.5 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold text-sm transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>

        {/* Suggested Prompts & Context */}
        <div className="lg:col-span-4 space-y-4 overflow-y-auto">
          <div className="glow-surface rounded-xl p-5">
            <h2 className="font-display text-sm font-semibold text-white mb-3">Quick Prompts</h2>
            <div className="space-y-2">
              {SUGGESTED_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="w-full text-left px-3 py-2.5 rounded-lg bg-[#071122] hover:bg-slate-800/70 border border-slate-800 text-xs text-slate-200 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="glow-surface rounded-xl p-5">
            <h2 className="font-display text-sm font-semibold text-white mb-2">Live Context Shared</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Copilot reads your {projects.length} project(s), {tasks.filter((t) => t.status === 'Delayed').length} delayed task(s),{' '}
              {safetyInspections.length} safety log(s), and {crackInspections.length} crack inspection(s) so answers reflect real workspace numbers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
