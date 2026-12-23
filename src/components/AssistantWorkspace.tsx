import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Check,
  Copy,
  Edit3,
  History,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { ChatAttachment, ChatConversation, ChatThreadMessage } from '../types/yantrik';

export const CHAT_STORE_KEY = 'yantrik_ai_conversations_v2';

export function loadStoredConversations(): ChatConversation[] {
  try {
    const raw = localStorage.getItem(CHAT_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ChatConversation[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const now = new Date().toISOString();
  return [{ id: `conv-${Date.now()}`, title: 'New Project Chat', createdAt: now, updatedAt: now, messages: [] }];
}

function makeTitleFromText(text: string): string {
  const clean = text.trim().replace(/\s+/g, ' ');
  return clean.length > 36 ? `${clean.slice(0, 36)}…` : clean || 'Project Chat';
}

function cleanTextForSpeech(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' Code block omitted. ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\|/g, ', ')
    .replace(/[-:]{3,}/g, ' ')
    .replace(/[*_~>#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickPreferredVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase() === 'en-gb') ||
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices[0]
  );
}

type VoiceStatus = 'idle' | 'requesting' | 'listening' | 'recording' | 'transcribing';

const SUGGESTIONS = [
  'Compare AAC blocks vs red clay bricks for my project',
  'How can I reduce total construction cost by 10%?',
  'Summarize my personalized schedule risks',
  'Explain what foundation type suits my building',
];

export interface AssistantWorkspaceProps {
  conversations: ChatConversation[];
  setConversations: React.Dispatch<React.SetStateAction<ChatConversation[]>>;
  activeId: string;
  setActiveId: (id: string) => void;
  contextSummary: string;
  variant?: 'light' | 'dark';
  showSidebarByDefault?: boolean;
  onClose?: () => void;
}

export const AssistantWorkspace: React.FC<AssistantWorkspaceProps> = ({
  conversations,
  setConversations,
  activeId,
  setActiveId,
  contextSummary,
  variant = 'light',
  showSidebarByDefault = false,
  onClose,
}) => {
  const isDark = variant === 'dark';
  const [historyOpen, setHistoryOpen] = useState(showSidebarByDefault);
  const [searchTerm, setSearchTerm] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechState, setSpeechState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [interimText, setInterimText] = useState('');

  const fileRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const cancelRecordingRef = useRef(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const baseInputRef = useRef('');

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeId) || conversations[0],
    [conversations, activeId]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, loading]);

  // Preload browser speech voices & cleanly release audio/mic resources on unmount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        voicesRef.current = window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
        window.speechSynthesis.cancel();
        recognitionRef.current?.abort?.();
        cancelRecordingRef.current = true;
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
        mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      };
    }
    return () => {
      recognitionRef.current?.abort?.();
      cancelRecordingRef.current = true;
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const filteredConvs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  }, [conversations, searchTerm]);

  const startNewConversation = () => {
    const now = new Date().toISOString();
    const conv: ChatConversation = {
      id: `conv-${Date.now()}`,
      title: 'New Project Chat',
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    if (!showSidebarByDefault) setHistoryOpen(false);
    setErrorMsg(null);
  };

  const deleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const now = new Date().toISOString();
        const fallback = { id: `conv-${Date.now()}`, title: 'New Project Chat', createdAt: now, updatedAt: now, messages: [] };
        setActiveId(fallback.id);
        return [fallback];
      }
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Please select an image or document under 10 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        dataUrl: String(reader.result),
        isImage: file.type.startsWith('image/'),
      });
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = async (overrideText?: string, isRegenerate = false) => {
    const text = (overrideText ?? input).trim();
    if (!text || loading || !activeConv) return;

    setErrorMsg(null);
    const now = new Date().toISOString();
    const currentHistory = isRegenerate ? activeConv.messages.slice(0, -1) : activeConv.messages;
    const userMsg: ChatThreadMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      text,
      attachmentName: attachment?.name,
      createdAt: now,
    };

    if (!isRegenerate) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConv.id
            ? {
                ...c,
                title: c.messages.length === 0 ? makeTitleFromText(text) : c.title,
                updatedAt: now,
                messages: [...c.messages, userMsg],
              }
            : c
        )
      );
      setInput('');
    } else {
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConv.id ? { ...c, messages: currentHistory, updatedAt: now } : c))
      );
    }

    const attPayload = attachment
      ? { name: attachment.name, mimeType: attachment.mimeType, data: attachment.dataUrl }
      : undefined;
    setAttachment(null);

    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          projectContext: contextSummary,
          history: currentHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          attachment: attPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'YANTRIK AI Assistant is temporarily unavailable.');
        return;
      }
      const replyMsg: ChatThreadMessage = {
        id: `m-ai-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'No response text received.',
        createdAt: new Date().toISOString(),
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConv.id
            ? { ...c, updatedAt: replyMsg.createdAt, messages: [...c.messages, replyMsg] }
            : c
        )
      );
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setErrorMsg('Network error reaching the AI server.');
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const stopGeneration = () => {
    abortRef.current?.abort();
    setLoading(false);
  };

  const stopStream = () => {
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
  };

  const transcribeRecordedBlob = async (blob: Blob) => {
    setVoiceStatus('transcribing');
    setVoiceNote('Transcribing your audio…');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read recorded audio.'));
        reader.readAsDataURL(blob);
      });
      const res = await fetch('/api/ai/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioData: dataUrl, mimeType: blob.type || 'audio/webm' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Voice transcription failed. Please type your message or try again.');
      } else if (data.text) {
        const spoken = String(data.text).trim();
        setInput((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
        setVoiceNote('Transcribed — review and press Send.');
        window.setTimeout(() => setVoiceNote(null), 3200);
      } else {
        setErrorMsg('No clear speech was detected in the recording. Please try again.');
      }
    } catch {
      setErrorMsg('Network error while transcribing audio. Please try again.');
    } finally {
      setVoiceStatus('idle');
    }
  };

  const startMediaRecorderFallback = async () => {
    if (
      typeof window === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setVoiceStatus('idle');
      setErrorMsg('Microphone recording is not supported in this browser. Try Chrome or Edge, or type your message.');
      return;
    }
    setVoiceStatus('requesting');
    setVoiceNote('Requesting microphone permission…');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      cancelRecordingRef.current = false;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stopStream();
        mediaRecorderRef.current = null;
        if (cancelRecordingRef.current || audioChunksRef.current.length === 0) {
          setVoiceStatus('idle');
          setVoiceNote(null);
          return;
        }
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        void transcribeRecordedBlob(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setVoiceStatus('recording');
      setVoiceNote('Recording audio… Click Done when you finish speaking.');
    } catch (err) {
      stopStream();
      setVoiceStatus('idle');
      const name = (err as Error)?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMsg('Microphone permission was denied. Allow microphone access in your browser settings and try again.');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setErrorMsg('No microphone device was found. Connect a microphone and try again.');
      } else {
        setErrorMsg('Could not access the microphone. Check your browser permissions and try again.');
      }
    }
  };

  const stopVoiceInput = (cancel = false) => {
    setInterimText('');
    if (voiceStatus === 'listening') {
      try {
        if (cancel) {
          recognitionRef.current?.abort?.();
          setInput(baseInputRef.current);
        } else {
          recognitionRef.current?.stop?.();
        }
      } catch {
        // ignore stop errors
      }
      setVoiceStatus('idle');
      setVoiceNote(cancel ? null : 'Voice captured — review and press Send.');
      if (!cancel) window.setTimeout(() => setVoiceNote(null), 2800);
      return;
    }
    if (voiceStatus === 'recording' && mediaRecorderRef.current) {
      cancelRecordingRef.current = cancel;
      try {
        mediaRecorderRef.current.stop();
      } catch {
        stopStream();
        setVoiceStatus('idle');
      }
      return;
    }
    stopStream();
    setVoiceStatus('idle');
    setVoiceNote(null);
  };

  const toggleVoiceInput = () => {
    if (voiceStatus === 'listening' || voiceStatus === 'recording') {
      stopVoiceInput(false);
      return;
    }
    if (voiceStatus === 'requesting' || voiceStatus === 'transcribing') {
      return;
    }

    setErrorMsg(null);
    setInterimText('');
    baseInputRef.current = input;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      void startMediaRecorderFallback();
      return;
    }

    try {
      const rec = new SR();
      rec.lang = 'en-IN';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      let fellBack = false;
      let finalChunk = '';

      rec.onstart = () => {
        setVoiceStatus('listening');
        setVoiceNote('Listening… Speak your question clearly.');
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onresult = (e: any) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const text = e.results[i]?.[0]?.transcript || '';
          if (e.results[i].isFinal) {
            finalChunk += (finalChunk ? ' ' : '') + text.trim();
          } else {
            interim += text;
          }
        }
        setInterimText(interim.trim());
        const combined = [baseInputRef.current.trim(), finalChunk.trim()].filter(Boolean).join(' ');
        if (finalChunk.trim()) setInput(combined);
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onerror = (ev: any) => {
        const code = ev?.error || '';
        setInterimText('');
        if (code === 'aborted') {
          setVoiceStatus('idle');
          return;
        }
        if (code === 'not-allowed' || code === 'permission-denied') {
          setVoiceStatus('idle');
          setVoiceNote(null);
          setErrorMsg('Microphone permission was denied. Allow mic access in your browser bar and try again.');
          return;
        }
        if (code === 'audio-capture') {
          setVoiceStatus('idle');
          setVoiceNote(null);
          setErrorMsg('No microphone detected. Check your input device and try again.');
          return;
        }
        if (code === 'no-speech') {
          setVoiceStatus('idle');
          setVoiceNote('No speech detected — tap the mic and speak again.');
          window.setTimeout(() => setVoiceNote(null), 3200);
          return;
        }
        if (code === 'service-not-allowed' || code === 'network') {
          fellBack = true;
          setVoiceNote('Switching to recorder fallback…');
          void startMediaRecorderFallback();
          return;
        }
        setVoiceStatus('idle');
        setVoiceNote(null);
        setErrorMsg(`Voice recognition stopped (${code || 'unknown error'}). Try again or type your message.`);
      };
      rec.onend = () => {
        recognitionRef.current = null;
        setInterimText('');
        if (!fellBack) {
          setVoiceStatus((prev) => (prev === 'listening' ? 'idle' : prev));
          if (finalChunk.trim()) {
            setVoiceNote('Voice captured — review and press Send.');
            window.setTimeout(() => setVoiceNote(null), 2800);
          } else {
            setVoiceNote((prev) => (prev === 'Listening… Speak your question clearly.' ? null : prev));
          }
        }
      };

      recognitionRef.current = rec;
      setVoiceStatus('requesting');
      setVoiceNote('Requesting microphone permission…');
      rec.start();
    } catch {
      void startMediaRecorderFallback();
    }
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setSpeechState('idle');
  };

  const playSpeech = (msg: ChatThreadMessage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setErrorMsg('Audio playback (text-to-speech) is not supported in this browser.');
      return;
    }
    setErrorMsg(null);
    window.speechSynthesis.cancel();
    const text = cleanTextForSpeech(msg.text);
    if (!text) {
      setErrorMsg('This reply has no readable text to play aloud.');
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(text);
      const voices = voicesRef.current.length ? voicesRef.current : window.speechSynthesis.getVoices();
      const preferred = pickPreferredVoice(voices);
      if (preferred) {
        utter.voice = preferred;
        utter.lang = preferred.lang;
      } else {
        utter.lang = 'en-IN';
      }
      utter.rate = 1.0;
      utter.pitch = 1.0;
      utter.onstart = () => {
        setSpeakingId(msg.id);
        setSpeechState('playing');
      };
      utter.onpause = () => setSpeechState('paused');
      utter.onresume = () => setSpeechState('playing');
      utter.onend = () => {
        setSpeakingId(null);
        setSpeechState('idle');
      };
      utter.onerror = (ev) => {
        const errCode = (ev as SpeechSynthesisErrorEvent)?.error;
        if (errCode !== 'canceled' && errCode !== 'interrupted') {
          setErrorMsg('Audio playback could not start on this device. Check speaker volume or try another browser.');
        }
        setSpeakingId(null);
        setSpeechState('idle');
      };
      setSpeakingId(msg.id);
      setSpeechState('playing');
      window.speechSynthesis.speak(utter);
    } catch {
      setSpeakingId(null);
      setSpeechState('idle');
      setErrorMsg('Unable to start audio playback in this browser.');
    }
  };

  const pauseResumeSpeech = (msg: ChatThreadMessage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId !== msg.id) {
      playSpeech(msg);
      return;
    }
    if (speechState === 'playing') {
      window.speechSynthesis.pause();
      setSpeechState('paused');
    } else if (speechState === 'paused') {
      window.speechSynthesis.resume();
      setSpeechState('playing');
    }
  };

  const copyMessage = async (msg: ChatThreadMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const shellCls = isDark
    ? 'bg-[#071329] text-[#F4FAFF]'
    : 'bg-white/95 text-[#0B2545] rounded-2xl border border-[#087BFF]/25 shadow-lg overflow-hidden';

  const headerCls = isDark
    ? 'px-4 py-3.5 border-b border-cyan-500/25 bg-[#0B1B36] flex items-center justify-between gap-2'
    : 'px-4 py-3.5 border-b border-sky-200 bg-gradient-to-r from-sky-50 to-indigo-50/70 flex items-center justify-between gap-2';

  const sidebarCls = isDark
    ? 'border-b md:border-b-0 md:border-r border-cyan-500/20 bg-[#050E20] p-3 space-y-2.5'
    : 'border-b md:border-b-0 md:border-r border-sky-200 bg-[#F4F9FF] p-3 space-y-2.5';

  return (
    <div className={`flex flex-col h-full ${shellCls}`}>
      {/* Header */}
      <div className={headerCls}>
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#21D4FD] to-[#087BFF] flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(33,212,253,0.45)]">
            <span className="w-2.5 h-2.5 rounded-full bg-white" />
          </span>
          <div className="min-w-0">
            <h2 className={`font-hero text-xs font-bold tracking-wider truncate ${isDark ? 'text-white' : 'text-[#0B2545]'}`}>
              YANTRIK AI ASSISTANT
            </h2>
            <p className={`text-[10px] font-mono truncate ${isDark ? 'text-[#8CEBFF]' : 'text-[#087BFF]'}`}>
              {activeConv?.title || 'Context-Aware Construction Chat'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHistoryOpen((v) => !v)}
            className={`p-1.5 rounded-lg border text-xs transition-colors ${
              historyOpen
                ? isDark
                  ? 'border-[#21D4FD] text-[#21D4FD] bg-[#21D4FD]/10'
                  : 'border-[#087BFF] text-[#087BFF] bg-sky-100'
                : isDark
                  ? 'border-slate-700 text-slate-300 hover:text-white'
                  : 'border-sky-200 text-[#36567D] hover:border-[#087BFF] hover:text-[#087BFF]'
            }`}
            title="Conversation History"
          >
            <History className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={startNewConversation}
            className={`p-1.5 rounded-lg border text-xs transition-colors ${
              isDark
                ? 'border-slate-700 text-slate-300 hover:text-white'
                : 'border-sky-200 text-[#36567D] hover:border-[#087BFF] hover:text-[#087BFF]'
            }`}
            title="New Chat"
          >
            <Plus className="w-4 h-4" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className={`p-1.5 rounded-lg ${isDark ? 'text-slate-400 hover:text-white' : 'text-[#36567D] hover:text-[#0B2545]'}`}
              aria-label="Close AI Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className={`flex-1 flex min-h-0 ${showSidebarByDefault ? 'flex-col md:flex-row' : 'flex-col'}`}>
        {/* History Drawer / Sidebar */}
        {historyOpen && (
          <div className={`${sidebarCls} ${showSidebarByDefault ? 'md:w-64 shrink-0 max-h-56 md:max-h-none' : 'max-h-56'} overflow-y-auto`}>
            <div className="relative">
              <Search className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-400' : 'text-[#36567D]'}`} />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search chats…"
                className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none ${
                  isDark
                    ? 'bg-[#071329] border-slate-700 text-white focus:border-[#21D4FD]'
                    : 'bg-white border-sky-200 text-[#0B2545] focus:border-[#087BFF]'
                }`}
              />
            </div>
            <div className="space-y-1">
              {filteredConvs.map((c) => {
                const isAct = c.id === activeConv?.id;
                return (
                  <div
                    key={c.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs border transition-colors ${
                      isAct
                        ? isDark
                          ? 'bg-[#087BFF]/25 border-[#21D4FD]/45 text-white'
                          : 'bg-[#087BFF]/12 border-[#087BFF]/45 text-[#0B2545] font-medium'
                        : isDark
                          ? 'border-transparent hover:bg-slate-800/60 text-slate-300'
                          : 'border-transparent hover:bg-sky-100/70 text-[#36567D]'
                    }`}
                  >
                    {renamingId === c.id ? (
                      <input
                        autoFocus
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onBlur={() => {
                          setConversations((prev) =>
                            prev.map((x) => (x.id === c.id ? { ...x, title: renameDraft.trim() || x.title } : x))
                          );
                          setRenamingId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            setConversations((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, title: renameDraft.trim() || x.title } : x))
                            );
                            setRenamingId(null);
                          }
                        }}
                        className={`flex-1 border px-2 py-0.5 rounded text-xs ${
                          isDark ? 'bg-[#050A14] border-[#21D4FD] text-white' : 'bg-white border-[#087BFF] text-[#0B2545]'
                        }`}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveId(c.id);
                          if (!showSidebarByDefault) setHistoryOpen(false);
                        }}
                        className="flex-1 text-left truncate"
                      >
                        {c.title}
                      </button>
                    )}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(c.id);
                          setRenameDraft(c.title);
                        }}
                        className={`p-0.5 ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-[#087BFF]'}`}
                        title="Rename"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteConversation(c.id)}
                        className={`p-0.5 ${isDark ? 'text-slate-400 hover:text-rose-400' : 'text-slate-500 hover:text-rose-600'}`}
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {!activeConv || activeConv.messages.length === 0 ? (
              <div className="py-8 text-center space-y-4 max-w-xl mx-auto">
                <p className={`text-xs sm:text-sm leading-relaxed px-2 ${isDark ? 'text-[#A9C4E2]' : 'text-[#36567D]'}`}>
                  I automatically read your selected building, materials, INR cost estimate, schedule, and 3D design choices. Ask by typing, uploading a photo/document, or using voice input.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => sendMessage(s)}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                        isDark
                          ? 'border-cyan-500/25 bg-[#0B1B36] hover:border-[#21D4FD]/70 text-[#8CEBFF]'
                          : 'border-sky-200 bg-sky-50/80 hover:border-[#087BFF] hover:bg-sky-100/70 text-[#0B2545]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConv.messages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className={`rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? isDark
                        ? 'bg-[#087BFF]/30 border border-[#21D4FD]/45 text-white ml-8 sm:ml-14'
                        : 'bg-gradient-to-r from-[#087BFF] to-[#009EE8] text-white ml-8 sm:ml-16 shadow-sm'
                      : isDark
                        ? 'bg-[#0B1B36] border border-cyan-500/20 text-[#E6F4FF] mr-4 sm:mr-10'
                        : 'bg-[#F4F9FF] border border-sky-200 text-[#0B2545] mr-4 sm:mr-12'
                  }`}
                >
                  {msg.attachmentName && (
                    <p className={`text-[10px] font-mono mb-1 ${msg.role === 'user' ? 'text-sky-100' : isDark ? 'text-[#8CEBFF]' : 'text-[#087BFF]'}`}>
                      Attachment: {msg.attachmentName}
                    </p>
                  )}
                  {msg.role === 'assistant' ? (
                    <>
                      <div className={`yantrik-md ${isDark ? 'yantrik-md-dark' : ''} text-xs sm:text-[13px] overflow-x-auto`}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                      </div>
                      <div className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2 pt-2 border-t text-[11px] ${isDark ? 'border-slate-700/80 text-slate-400' : 'border-sky-200 text-[#36567D]'}`}>
                        <button type="button" onClick={() => copyMessage(msg)} className={`inline-flex items-center gap-1 ${isDark ? 'hover:text-white' : 'hover:text-[#087BFF]'}`}>
                          {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                        {speakingId === msg.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => pauseResumeSpeech(msg)}
                              className={`inline-flex items-center gap-1 font-medium ${isDark ? 'text-[#8CEBFF] hover:text-white' : 'text-[#087BFF] hover:underline'}`}
                              title={speechState === 'paused' ? 'Resume audio' : 'Pause audio'}
                            >
                              {speechState === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                              <span>{speechState === 'paused' ? 'Resume' : 'Pause'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={stopSpeech}
                              className="inline-flex items-center gap-1 text-rose-500 hover:underline"
                              title="Stop audio"
                            >
                              <Square className="w-3 h-3 fill-current" />
                              <span>Stop</span>
                            </button>
                            <span className={`text-[10px] font-mono ${isDark ? 'text-[#8CEBFF]' : 'text-[#087BFF]'}`}>
                              {speechState === 'paused' ? 'Paused' : 'Playing'}
                            </span>
                          </div>
                        ) : (
                          <button type="button" onClick={() => playSpeech(msg)} className={`inline-flex items-center gap-1 ${isDark ? 'hover:text-white' : 'hover:text-[#087BFF]'}`}>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Play Audio</span>
                          </button>
                        )}
                        {idx === activeConv.messages.length - 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const prevUser = activeConv.messages.slice(0, idx).reverse().find((m) => m.role === 'user');
                              if (prevUser) sendMessage(prevUser.text, true);
                            }}
                            className={`inline-flex items-center gap-1 ${isDark ? 'hover:text-white' : 'hover:text-[#087BFF]'}`}
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Regenerate</span>
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <p>{msg.text}</p>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs ${isDark ? 'bg-[#0B1B36] border-cyan-500/30 text-[#8CEBFF]' : 'bg-sky-50 border-sky-200 text-[#087BFF]'}`}>
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>YANTRIK AI is thinking…</span>
                </span>
                <button type="button" onClick={stopGeneration} className="inline-flex items-center gap-1 text-rose-500 hover:underline">
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
              </div>
            )}

            {errorMsg && (
              <p className={`text-xs rounded-xl px-3.5 py-2 border ${isDark ? 'text-amber-300 bg-amber-500/15 border-amber-500/35' : 'text-amber-800 bg-amber-50 border-amber-300'}`}>
                {errorMsg}
              </p>
            )}
            <div ref={endRef} />
          </div>

          {/* Input Composer */}
          <div className={`p-3 border-t space-y-2 ${isDark ? 'border-cyan-500/20 bg-[#0B1B36]' : 'border-sky-200 bg-[#F4F9FF]'}`}>
            {attachment && (
              <div className={`flex items-center justify-between text-[11px] border rounded-lg px-2.5 py-1.5 ${isDark ? 'bg-[#071329] border-cyan-500/30 text-[#8CEBFF]' : 'bg-white border-sky-300 text-[#087BFF]'}`}>
                <span className="truncate">Attached: {attachment.name}</span>
                <button type="button" onClick={() => setAttachment(null)} className="hover:opacity-75">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {(voiceStatus !== 'idle' || voiceNote) && (
              <div
                className={`flex items-center justify-between gap-2 text-[11px] border rounded-xl px-3 py-2 ${
                  voiceStatus === 'listening' || voiceStatus === 'recording'
                    ? isDark
                      ? 'bg-rose-500/15 border-rose-500/45 text-rose-200'
                      : 'bg-rose-50 border-rose-300 text-rose-800'
                    : isDark
                      ? 'bg-[#071329] border-cyan-500/35 text-[#8CEBFF]'
                      : 'bg-white border-sky-300 text-[#0B2545]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {voiceStatus === 'transcribing' || voiceStatus === 'requesting' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  ) : voiceStatus === 'listening' || voiceStatus === 'recording' ? (
                    <Mic className="w-3.5 h-3.5 shrink-0" />
                  ) : null}
                  <span className="truncate">
                    {interimText ? `"${interimText}"` : voiceNote || 'Ready'}
                  </span>
                </div>
                {(voiceStatus === 'listening' || voiceStatus === 'recording') && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => stopVoiceInput(false)}
                      className="px-2 py-0.5 rounded-md bg-[#087BFF] text-white font-medium hover:brightness-110"
                    >
                      Done
                    </button>
                    <button
                      type="button"
                      onClick={() => stopVoiceInput(true)}
                      className={`px-2 py-0.5 rounded-md border ${
                        isDark ? 'border-slate-600 text-slate-200' : 'border-slate-300 text-slate-700'
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-1.5"
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf,.docx,.xlsx,.csv,.txt"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={`p-2.5 rounded-xl border transition-colors ${
                  isDark
                    ? 'border-slate-700 hover:border-[#21D4FD]/60 text-slate-300 hover:text-white'
                    : 'border-sky-200 bg-white hover:border-[#087BFF] text-[#36567D] hover:text-[#087BFF]'
                }`}
                title="Upload image or document"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleVoiceInput}
                disabled={voiceStatus === 'transcribing'}
                className={`p-2.5 rounded-xl border transition-colors disabled:opacity-60 ${
                  voiceStatus === 'listening' || voiceStatus === 'recording'
                    ? 'bg-rose-500/15 border-rose-500 text-rose-500'
                    : isDark
                      ? 'border-slate-700 hover:border-[#21D4FD]/60 text-slate-300 hover:text-white'
                      : 'border-sky-200 bg-white hover:border-[#087BFF] text-[#36567D] hover:text-[#087BFF]'
                }`}
                title={
                  voiceStatus === 'listening' || voiceStatus === 'recording'
                    ? 'Finish voice input'
                    : 'Voice input (speech-to-text)'
                }
                aria-label={
                  voiceStatus === 'listening' || voiceStatus === 'recording'
                    ? 'Stop voice input'
                    : 'Start voice input'
                }
              >
                {voiceStatus === 'transcribing' || voiceStatus === 'requesting' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : voiceStatus === 'listening' || voiceStatus === 'recording' ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about your build…"
                className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none ${
                  isDark
                    ? 'bg-[#071329] border-slate-700 text-white focus:border-[#21D4FD]'
                    : 'bg-white border-sky-200 text-[#0B2545] focus:border-[#087BFF]'
                }`}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white disabled:opacity-50 hover:brightness-110 transition-all shadow-sm"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <p className={`text-[10px] text-center ${isDark ? 'text-[#94A9BF]' : 'text-[#55749B]'}`}>
              Voice input supports speech-to-text &amp; microphone recording. Assistant replies include Play, Pause, Resume &amp; Stop audio.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
