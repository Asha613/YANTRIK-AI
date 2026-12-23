import React, { useRef, useState } from 'react';
import { Download, Loader2, ShieldAlert, UploadCloud, ScanLine } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader, ResilientImage, SeverityIndicator } from '../ui/MotionPrimitives';
import { CrackInspectionRecord, GENERATED_IMAGES } from '../../types/yantrik';
import { exportTableToPDF } from '../../lib/exporters';
import { ContextualChatPanel } from '../ContextualChatPanel';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image.'));
    reader.readAsDataURL(file);
  });
}

export const CrackModule: React.FC = () => {
  const { projects, crackInspections, addCrackInspection, addReportRecord, pushToast } = useWorkspace();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || 'general');
  const [elementType, setElementType] = useState('Concrete Column');
  const [notes, setNotes] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageName, setImageName] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(crackInspections[0]?.id || null);

  const active: CrackInspectionRecord | undefined =
    crackInspections.find((c) => c.id === activeId) || crackInspections[0];

  const onFilePick = async (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) {
      pushToast('Invalid File', 'Please upload a concrete or masonry photograph.', 'warning');
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setPreviewUrl(dataUrl);
    setImageName(file.name);
    setErrorMsg(null);
  };

  const handleAnalyze = async () => {
    if (!previewUrl) {
      pushToast('Upload Required', 'Select a concrete surface photo first.', 'warning');
      return;
    }
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/crack-inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageData: previewUrl,
          imageName: imageName || 'surface.jpg',
          elementType,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Crack analysis is currently unavailable.');
        return;
      }
      await addCrackInspection({
        projectId: selectedProjectId || 'general',
        title: `${elementType} Screening — ${imageName.replace(/\.[^/.]+$/, '')}`,
        elementType,
        imageName: imageName || 'surface.jpg',
        imageRef: '',
        crackPattern: String(data.crackPattern || 'Unclassified visible surface pattern').slice(0, 100),
        visualSeverity: data.visualSeverity || 'Medium',
        summary: [data.summary, data.engineerDisclaimer].filter(Boolean).join(' '),
        observations: Array.isArray(data.observations) ? data.observations.map(String) : [],
        contributingFactors: Array.isArray(data.contributingFactors) ? data.contributingFactors.map(String) : [],
        nextSteps: Array.isArray(data.nextSteps) ? data.nextSteps.map(String) : [],
        sourceMode: 'gemini',
      });
      setActiveId(null);
    } catch {
      setErrorMsg('Network error reaching the crack inspection endpoint.');
    } finally {
      setAnalyzing(false);
    }
  };

  const loadDemoSample = async () => {
    setErrorMsg(null);
    setPreviewUrl(GENERATED_IMAGES.crackConcrete);
    setImageName('sample_beam_joint.jpg');
    await addCrackInspection({
      projectId: selectedProjectId || 'general',
      title: 'Beam-Column Diagonal Crack Sample (DEMO)',
      elementType: 'Concrete Beam',
      imageName: 'sample_beam_joint.jpg',
      imageRef: GENERATED_IMAGES.crackConcrete,
      crackPattern: 'Diagonal Crack with Localized Spalling',
      visualSeverity: 'High',
      summary:
        'Clearly labeled DEMO MODE result. Demonstrates how visible diagonal cracking and surface honeycombing near a beam-column junction are documented. Visual images never measure crack width/depth or certify structural safety.',
      observations: [
        'Diagonal surface separation running upward toward the column-beam junction.',
        'Exposed coarse aggregate matrix indicating minor localized cover loss or honeycombing.',
      ],
      contributingFactors: [
        'Possible shear stress near the support.',
        'Concrete segregation or insufficient vibration during casting.',
        'Shrinkage or early formwork stripping.',
      ],
      nextSteps: [
        'Arrange an on-site visit from a licensed structural engineer.',
        'Perform crack gauge monitoring and non-destructive testing if advised.',
        'Avoid adding extra structural load until reviewed.',
      ],
      sourceMode: 'demo',
    });
  };

  const downloadPDF = async () => {
    if (!active) return;
    exportTableToPDF(
      `YANTRIK_Crack_Report_${active.elementType.replace(/\s+/g, '_')}`,
      'Structural Crack Screening Report',
      `${active.sourceMode === 'demo' ? 'DEMO DATA' : 'Gemini AI Screening'} · ${active.elementType}`,
      active.summary,
      ['Section', 'Details'],
      [
        ['Observed Pattern', active.crackPattern],
        ['Visual Severity', active.visualSeverity],
        ...active.observations.map((o, i) => [`Observation ${i + 1}`, o]),
        ...active.contributingFactors.map((f, i) => [`Possible Factor ${i + 1}`, f]),
        ...active.nextSteps.map((s, i) => [`Recommended Step ${i + 1}`, s]),
      ],
      'Photographs alone cannot establish crack width, internal depth, reinforcement condition, or structural safety. A qualified licensed structural engineer must examine serious findings on site.'
    );
    await addReportRecord({
      projectId: active.projectId,
      reportType: 'Structural Inspection',
      title: active.title,
      format: 'PDF',
      summary: `${active.crackPattern} · Visual severity: ${active.visualSeverity}.`,
    });
    pushToast('Report Exported', 'Crack screening PDF saved.', 'success');
  };

  return (
    <div>
      <ModuleHeader
        title="AI Structural Crack Analysis"
        description="Upload photographs of concrete walls, columns, beams, or slabs to screen visible crack patterns and surface deterioration. Dimensions and structural safety are never invented from images."
        actions={
          <button
            type="button"
            onClick={loadDemoSample}
            className="px-4 py-2 rounded-lg border border-slate-700 hover:border-cyan-500/50 text-slate-200 text-sm font-medium whitespace-nowrap"
          >
            Load Sample Crack Case
          </button>
        }
      />

      <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
          Engineering disclaimer: Visual AI screening highlights possible surface patterns only. It cannot measure exact crack width/depth or certify load-bearing safety. Always consult a qualified structural engineer for diagonal, wide, growing, or spalling concrete defects.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <div className="glow-surface rounded-xl p-5 space-y-4">
            <label className="block">
              <span className="text-xs text-slate-400">Project</span>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="general">General Screening</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs text-slate-400">Structural Element</span>
              <select
                value={elementType}
                onChange={(e) => setElementType(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                {['Concrete Wall', 'Concrete Column', 'Concrete Beam', 'Roof / Floor Slab', 'Masonry Plaster Surface'].map((el) => (
                  <option key={el} value={el}>{el}</option>
                ))}
              </select>
            </label>

            <div
              onClick={() => inputRef.current?.click()}
              className="relative rounded-xl border-2 border-dashed border-slate-700 hover:border-cyan-500/60 bg-[#050B16]/70 overflow-hidden cursor-pointer min-h-[220px] flex items-center justify-center p-4"
            >
              <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFilePick(e.target.files?.[0])} />
              {previewUrl ? (
                <>
                  <img src={previewUrl} alt="Concrete surface preview" data-cursor="inspect" className="w-full h-52 object-cover rounded-lg" />
                  {analyzing && (
                    <div className="absolute inset-0 bg-[#050B16]/60 flex flex-col items-center justify-center">
                      <div className="absolute inset-x-0 top-0 h-1 bg-cyan-400 shadow-[0_0_18px_#22d3ee] animate-scan" />
                      <Loader2 className="w-7 h-7 text-cyan-300 animate-spin mb-2" />
                      <span className="text-xs text-white">Screening visible crack patterns…</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center">
                  <UploadCloud className="w-9 h-9 text-cyan-400 mx-auto mb-2.5" />
                  <p className="text-sm font-medium text-white">Upload concrete or wall photo</p>
                  <p className="text-xs text-slate-400 mt-1">Clear, well-lit close-ups work best</p>
                </div>
              )}
            </div>

            <label className="block">
              <span className="text-xs text-slate-400">Optional Notes (location, moisture, growth)</span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Near window corner, slight dampness after rain."
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </label>

            {errorMsg && (
              <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">{errorMsg}</p>
            )}

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing || !previewUrl}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold text-sm transition-colors"
            >
              {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanLine className="w-4 h-4" />}
              <span>{analyzing ? 'Examining Surface…' : 'Examine Surface with Gemini'}</span>
            </button>
          </div>

          <div className="glow-surface rounded-xl p-5">
            <h2 className="font-display text-base font-semibold text-white mb-3">Screening History</h2>
            <div className="divide-y divide-slate-800/80">
              {crackInspections.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveId(c.id)}
                  className={`w-full text-left py-3 px-2 rounded-lg ${active?.id === c.id ? 'bg-cyan-500/10' : 'hover:bg-slate-800/40'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white truncate">{c.title}</p>
                    <SeverityIndicator severity={c.visualSeverity} />
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{c.crackPattern} · {c.sourceMode === 'demo' ? 'DEMO' : 'Gemini'}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {active ? (
            <div className="glow-surface rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-800/80">
                <div>
                  <p className="text-xs text-cyan-300">
                    {active.sourceMode === 'demo' ? 'DEMO DATA — Example Assessment' : 'Gemini Multimodal Screening'} · {active.elementType}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-white mt-1">{active.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={downloadPDF}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-white text-slate-950 font-semibold text-xs shrink-0 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
              </div>

              {active.imageRef && (
                <div className="rounded-xl overflow-hidden border border-slate-800 h-60">
                  <ResilientImage src={active.imageRef} alt={active.title} />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg bg-[#071122] border border-slate-800 p-4">
                  <p className="text-xs text-slate-400">Visible Crack Pattern</p>
                  <p className="text-base font-semibold text-white mt-1">{active.crackPattern}</p>
                </div>
                <div className="rounded-lg bg-[#071122] border border-slate-800 p-4">
                  <p className="text-xs text-slate-400">Visual Severity Rating</p>
                  <div className="mt-1.5">
                    <SeverityIndicator severity={active.visualSeverity} />
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">{active.summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { heading: 'Observed Abnormalities', items: active.observations },
                  { heading: 'Possible Factors', items: active.contributingFactors },
                  { heading: 'Recommended Next Steps', items: active.nextSteps },
                ].map((col) => (
                  <div key={col.heading} className="rounded-lg bg-[#071122] border border-slate-800 p-4">
                    <h3 className="text-sm font-semibold text-cyan-200 mb-2">{col.heading}</h3>
                    <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                      {col.items.map((txt, idx) => (
                        <li key={idx}>{txt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <ContextualChatPanel
                title="Crack Assessment AI Assistant"
                subtitle={`Scoped to "${active.title}" (${active.elementType})`}
                contextText={[
                  `Crack Screening: ${active.title} (${active.sourceMode === 'demo' ? 'DEMO DATA' : 'Gemini AI'})`,
                  `Element: ${active.elementType} | Pattern: ${active.crackPattern} | Visual Severity: ${active.visualSeverity}`,
                  `Summary: ${active.summary}`,
                  `Observations: ${active.observations.join('; ')}`,
                  `Possible Factors: ${active.contributingFactors.join('; ')}`,
                  `Next Steps: ${active.nextSteps.join('; ')}`,
                ].join('\n')}
                suggestions={[
                  'What could cause this pattern?',
                  'What should I inspect next?',
                  'Is an engineer visit urgent?',
                  'How do we monitor growth?',
                ]}
              />
            </div>
          ) : (
            <div className="glow-surface rounded-xl p-10 text-center text-slate-400 text-sm">
              Upload a surface photo or load the sample diagonal crack case.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
