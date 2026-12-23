import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Loader2, Send, Sparkles, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatINR } from '../lib/calculations';

interface DrawerTurn {
  role: 'user' | 'assistant';
  text: string;
}

const STARTERS = [
  'Summarize my active project risks',
  'Estimate materials for a 1500 sq ft G+1 house in INR',
  'Draft a morning PPE checklist',
];

export const FloatingCopilotDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  activeProjectId: string;
  activeModuleLabel: string;
}> = ({ open, onClose, activeProjectId, activeModuleLabel }) => {
  const { projects, tasks, safetyInspections, crackInspections } = useWorkspace();
  const [messages, setMessages] = useState<DrawerTurn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0];

  const buildContext = () => {
    const parts = [`Current View: ${activeModuleLabel}`];
    if (activeProject) {
      const pTasks = tasks.filter((t) => t.projectId === activeProject.id);
      const pSafety = safetyInspections.filter((s) => s.projectId === activeProject.id);
      const pCracks = crackInspections.filter((c) => c.projectId === activeProject.id);
      parts.push(
        `Selected Project: ${activeProject.name} (${activeProject.isDemo ? 'DEMO DATA' : 'User Project'})`,
        `Status: ${activeProject.status} | Progress: ${activeProject.progress}% | Location: ${activeProject.location}`,
        `Budget: Est. ${formatINR(activeProject.estimatedCost)} vs Actual ${formatINR(activeProject.actualCost)}`,
        `Counts: ${pTasks.length} tasks, ${pSafety.length} safety checks, ${pCracks.length} crack screenings`
      );
    }
    return parts.join('\n');
  };

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || loading) return;
    setErrorMsg(null);
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          projectContext: buildContext(),
          history: messages.slice(-6),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Copilot is currently unavailable.');
        return;
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply || 'No response received.' }]);
    } catch {
      setErrorMsg('Network error reaching the AI server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#050A14] border-l border-cyan-500/30 shadow-2xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-3 bg-[#0B1424]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#087BFF] to-[#21D4FD] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-[#050A14]" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold text-white truncate">
                    YANTRIK AI Copilot
                  </h2>
                  <p className="text-[11px] text-[#8CEBFF] truncate">
                    {activeProject ? activeProject.name : activeModuleLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                aria-label="Close Copilot drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="py-8 text-center space-y-4">
                  <p className="text-xs text-[#94A9BF] leading-relaxed px-4">
                    Quickly ask questions grounded in your current project and active view ({activeModuleLabel}) without leaving the page.
                  </p>
                  <div className="space-y-2">
                    {STARTERS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => send(s)}
                        className="w-full text-left px-3.5 py-2.5 rounded-lg border border-cyan-500/20 bg-[#0B1424] hover:border-[#21D4FD]/60 text-xs text-[#8CEBFF] transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-3 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#087BFF]/25 border border-[#087BFF]/45 text-white ml-8'
                        : 'bg-[#0B1424] border border-slate-800 text-slate-200 mr-4'
                    }`}
                  >
                    {m.role === 'assistant' ? (
                      <div className="yantrik-md text-xs overflow-x-auto">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>
                      </div>
                    ) : (
                      <p>{m.text}</p>
                    )}
                  </div>
                ))
              )}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#8CEBFF] px-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Thinking…</span>
                </div>
              )}
              {errorMsg && (
                <p className="text-xs text-[#FFB547] bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="p-4 border-t border-slate-800/80 bg-[#0B1424] flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask YANTRIK Copilot…"
                className="flex-1 px-3 py-2.5 rounded-lg bg-[#050A14] border border-slate-700 text-xs text-white focus:border-[#21D4FD] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 rounded-lg bg-gradient-to-r from-[#087BFF] to-[#21D4FD] text-[#050A14] disabled:opacity-50 hover:brightness-110 transition-all"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
