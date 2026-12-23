import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Loader2, MessageSquareText, Send } from 'lucide-react';

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export const ContextualChatPanel: React.FC<{
  title: string;
  subtitle: string;
  contextText: string;
  suggestions: string[];
}> = ({ title, subtitle, contextText, suggestions }) => {
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sendQuestion = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;
    setErrorMsg(null);
    const nextHistory = [...messages, { role: 'user' as const, text }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          projectContext: contextText,
          history: messages.slice(-6),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Assistant is currently unavailable.');
        return;
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply || 'No response received.' }]);
    } catch {
      setErrorMsg('Network error contacting the AI server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-cyan-500/25 bg-[#050A14]/85 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <MessageSquareText className="w-4 h-4 text-[#21D4FD]" />
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <p className="text-[11px] text-[#94A9BF]">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => sendQuestion(s)}
            disabled={loading}
            className="text-[11px] px-2.5 py-1 rounded-md border border-cyan-500/25 bg-[#0B1424] hover:border-[#21D4FD]/60 text-[#8CEBFF] transition-colors disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      {messages.length > 0 && (
        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-lg p-3 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#087BFF]/20 border border-[#087BFF]/40 text-white ml-6'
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
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#8CEBFF] px-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing active inspection context…</span>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <p className="text-xs text-[#FFB547] bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
          {errorMsg}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion();
        }}
        className="flex items-center gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a follow-up question about this record…"
          className="flex-1 px-3 py-2 rounded-lg bg-[#0B1424] border border-slate-700 text-xs text-white focus:border-[#21D4FD] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#087BFF] hover:bg-[#21D4FD] hover:text-[#050A14] disabled:opacity-50 text-white text-xs font-semibold transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
};
