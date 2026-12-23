import React, { useRef, useState } from 'react';
import { FileText, Loader2, UploadCloud } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader } from '../ui/MotionPrimitives';
import { DocumentRecord } from '../../types/yantrik';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export const DocumentsModule: React.FC = () => {
  const { projects, documents, addDocumentRecord, pushToast } = useWorkspace();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || 'general');
  const [question, setQuestion] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [qaAnswer, setQaAnswer] = useState<string | null>(null);
  const [activeDocId, setActiveDocId] = useState<string | null>(documents[0]?.id || null);

  const activeDoc: DocumentRecord | undefined =
    documents.find((d) => d.id === activeDocId) || documents[0];

  const handleAnalyze = async () => {
    if (!file) {
      pushToast('Choose a File', 'Upload a PDF, Word, Excel, CSV, TXT, or photo first.', 'warning');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      pushToast('File Too Large', 'Maximum file size is 12 MB.', 'warning');
      return;
    }
    setAnalyzing(true);
    setErrorMsg(null);
    setQaAnswer(null);
    try {
      const fileData = await fileToDataUrl(file);
      const res = await fetch('/api/ai/document-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          fileData,
          question: question.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Document analysis is unavailable.');
        return;
      }
      if (data.answer) setQaAnswer(data.answer);
      await addDocumentRecord({
        projectId: selectedProjectId || 'general',
        fileName: file.name,
        fileType: file.type || file.name.split('.').pop() || 'document',
        fileSize: file.size,
        summary: String(data.summary || 'Document analyzed.').slice(0, 2400),
        extractedFields: Array.isArray(data.extractedFields)
          ? data.extractedFields.slice(0, 25).map((f: { label?: string; value?: string }) => ({
              label: String(f.label || 'Field').slice(0, 80),
              value: String(f.value || '').slice(0, 240),
            }))
          : [],
      });
      setActiveDocId(null);
    } catch {
      setErrorMsg('Network error reaching the document analysis service.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      <ModuleHeader
        title="Document Intelligence"
        description="Upload PDFs, Word (.docx), Excel (.xlsx), CSV, TXT files, or site photographs to extract readable facts and summaries without inventing missing content."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <div className="glow-surface rounded-xl p-6 space-y-4">
            <label className="block">
              <span className="text-xs text-slate-400">Assign to Project</span>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
              >
                <option value="general">General Repository</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>

            <div
              onClick={() => inputRef.current?.click()}
              className="rounded-xl border-2 border-dashed border-slate-700 hover:border-cyan-500/60 bg-[#050B16]/70 p-8 text-center cursor-pointer transition-colors"
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.xlsx,.xls,.csv,.txt,image/*"
                className="hidden"
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null);
                  setErrorMsg(null);
                }}
              />
              <UploadCloud className="w-9 h-9 text-cyan-400 mx-auto mb-2.5" />
              <p className="text-sm font-medium text-white">
                {file ? file.name : 'Choose a construction document or photo'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                PDF, Word (.docx), Excel (.xlsx), CSV, TXT, JPG, PNG
              </p>
            </div>

            <label className="block">
              <span className="text-xs text-slate-400">Optional Question About This Document</span>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., What are the payment terms and cement rate?"
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
              />
            </label>

            {errorMsg && (
              <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">{errorMsg}</p>
            )}

            <button
              type="button"
              disabled={analyzing || !file}
              onClick={handleAnalyze}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold text-sm"
            >
              {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              <span>{analyzing ? 'Extracting & Summarizing…' : 'Analyze Document'}</span>
            </button>
          </div>

          <div className="glow-surface rounded-xl p-5">
            <h2 className="font-display text-base font-semibold text-white mb-3">Saved Documents ({documents.length})</h2>
            <div className="divide-y divide-slate-800/80">
              {documents.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setActiveDocId(d.id)}
                  className={`w-full text-left py-3 px-2 rounded-lg ${activeDoc?.id === d.id ? 'bg-cyan-500/10' : 'hover:bg-slate-800/40'}`}
                >
                  <p className="text-sm font-medium text-white truncate">{d.fileName}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{Math.round(d.fileSize / 1024)} KB · {d.extractedFields.length} extracted fields</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {activeDoc ? (
            <div className="glow-surface rounded-xl p-6 space-y-5">
              <div className="pb-4 border-b border-slate-800/80">
                <p className="text-xs text-cyan-300 font-mono">{activeDoc.fileType}</p>
                <h2 className="font-display text-2xl font-semibold text-white mt-1 break-all">{activeDoc.fileName}</h2>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white mb-1.5">Extracted Summary</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{activeDoc.summary}</p>
              </div>

              {qaAnswer && (
                <div className="rounded-lg border border-cyan-500/30 bg-[#09162B] p-4">
                  <p className="text-xs font-semibold text-cyan-300 mb-1">Answer to Your Question</p>
                  <p className="text-sm text-slate-200 leading-relaxed">{qaAnswer}</p>
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold text-white mb-3">Extracted Information Cards</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeDoc.extractedFields.map((f, i) => (
                    <div key={i} className="rounded-lg border border-slate-800 bg-[#071122] p-3.5">
                      <p className="text-xs text-slate-400">{f.label}</p>
                      <p className="text-sm font-medium text-white mt-0.5">{f.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="glow-surface rounded-xl p-10 text-center text-sm text-slate-400">
              Upload a document on the left to extract its contents truthfully.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
