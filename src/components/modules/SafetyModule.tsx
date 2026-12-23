import React, { useRef, useState } from 'react';
import { Download, Loader2, ScanSearch, UploadCloud } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader, ResilientImage, SeverityIndicator } from '../ui/MotionPrimitives';
import { GENERATED_IMAGES, SafetyFinding, SafetyInspectionRecord, SeverityLevel } from '../../types/yantrik';
import { exportTableToPDF } from '../../lib/exporters';
import { ContextualChatPanel } from '../ContextualChatPanel';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export const SafetyModule: React.FC = () => {
  const {
    projects,
    safetyInspections,
    addSafetyInspection,
    updateSafetyInspectionFindings,
    addReportRecord,
    pushToast,
  } = useWorkspace();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || 'general');
  const [title, setTitle] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [imageName, setImageName] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(safetyInspections[0]?.id || null);

  const activeRecord: SafetyInspectionRecord | undefined =
    safetyInspections.find((s) => s.id === activeRecordId) || safetyInspections[0];

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Invalid File', 'Please select a PNG, JPG, or WEBP construction photograph.', 'warning');
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      setPreviewUrl(dataUrl);
      setImageName(file.name);
      setTitle((t) => t || `Safety Check — ${file.name.replace(/\.[^/.]+$/, '')}`);
      setErrorMsg(null);
    } catch {
      pushToast('Read Error', 'Could not read the selected image.', 'error');
    }
  };

  const handleAnalyze = async () => {
    if (!previewUrl) {
      pushToast('Upload Required', 'Upload a construction photo first, or run the sample demo inspection.', 'warning');
      return;
    }
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const proj = projects.find((p) => p.id === selectedProjectId);
      const res = await fetch('/api/ai/safety-inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageData: previewUrl,
          imageName: imageName || 'site-photo.jpg',
          projectContext: proj ? `${proj.name} (${proj.projectType}, ${proj.location})` : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gemini safety analysis is unavailable right now.');
        pushToast('Analysis Notice', data.error || 'Unable to analyze photograph.', 'warning');
        return;
      }

      const mappedFindings: SafetyFinding[] = (Array.isArray(data.findings) ? data.findings : []).map(
        (f: { name?: string; category?: string; description?: string; severity?: SeverityLevel; correctiveAction?: string }) => ({
          name: String(f.name || 'Observed condition').slice(0, 140),
          category: String(f.category || 'Site Safety').slice(0, 80),
          description: String(f.description || '').slice(0, 500),
          severity: (['Low', 'Medium', 'High', 'Critical'].includes(f.severity || '') ? f.severity : 'Medium') as SeverityLevel,
          correctiveAction: String(f.correctiveAction || 'Review on site and apply corrective control.').slice(0, 400),
          reviewStatus: 'Open',
        })
      );

      await addSafetyInspection({
        projectId: selectedProjectId || 'general',
        title: title.trim() || `Safety Review — ${imageName || 'Photo'}`,
        imageName: imageName || 'site-photo.jpg',
        imageRef: '',
        summary: [data.summary, data.visibilityNote ? `Visibility note: ${data.visibilityNote}` : '']
          .filter(Boolean)
          .join(' '),
        overallSeverity: data.overallSeverity || 'Medium',
        sourceMode: 'gemini',
        findings: mappedFindings,
      });
      setActiveRecordId(null);
    } catch {
      setErrorMsg('Network error while contacting the AI safety analysis server.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLoadDemoSample = async () => {
    setErrorMsg(null);
    setPreviewUrl(GENERATED_IMAGES.safetySite);
    setImageName('sample_scaffolding_site.jpg');
    await addSafetyInspection({
      projectId: selectedProjectId || 'general',
      title: 'Scaffold & PPE Walkthrough (DEMO SAMPLE)',
      imageName: 'sample_scaffolding_site.jpg',
      imageRef: GENERATED_IMAGES.safetySite,
      summary:
        'Clearly labeled DEMO MODE result (not a live AI scan). Shows three engineers with hard hats, reflective vests, and closed boots checking modular scaffolding. Highlights slab debris and toe-board verification as routine safety checks.',
      overallSeverity: 'Medium',
      sourceMode: 'demo',
      findings: [
        {
          name: 'Loose concrete rubble near scaffold base',
          category: 'Blocked Pathways / Housekeeping',
          description: 'Small debris and tie-wire remnants visible on the walking slab create a slip/trip risk.',
          severity: 'Medium',
          correctiveAction: 'Sweep loose rubble and place scrap wires in a marked waste container.',
          reviewStatus: 'Open',
        },
        {
          name: 'Verify toe-board coverage on working bay',
          category: 'Unsafe Scaffolding',
          description: 'Rails are present, though perimeter toe-boards are absent at the far frame edge.',
          severity: 'Medium',
          correctiveAction: 'Install continuous toe-boards prior to storing hand tools or materials.',
          reviewStatus: 'Open',
        },
        {
          name: 'Protective eyewear check',
          category: 'PPE Observation',
          description: 'Helmets, vests, and boots appear worn; eyewear is not clearly visible from every angle.',
          severity: 'Low',
          correctiveAction: 'Ensure safety glasses are worn during active cutting, drilling, or chipping.',
          reviewStatus: 'Open',
        },
      ],
    });
  };

  const toggleReviewStatus = async (idx: number) => {
    if (!activeRecord) return;
    const order: SafetyFinding['reviewStatus'][] = ['Open', 'Reviewed', 'Resolved'];
    const nextFindings = activeRecord.findings.map((f, i) => {
      if (i !== idx) return f;
      const nextStatus = order[(order.indexOf(f.reviewStatus) + 1) % order.length];
      return { ...f, reviewStatus: nextStatus };
    });
    await updateSafetyInspectionFindings(activeRecord.id, nextFindings, activeRecord.summary);
  };

  const handleDownloadPDF = async () => {
    if (!activeRecord) return;
    exportTableToPDF(
      `YANTRIK_Safety_Report_${activeRecord.title.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 28)}`,
      'AI Safety Inspection Report',
      `${activeRecord.sourceMode === 'demo' ? 'DEMO DATA' : 'Gemini Multimodal Review'} · ${activeRecord.imageName}`,
      activeRecord.summary,
      ['Finding', 'Category', 'Severity', 'Status', 'Corrective Action'],
      activeRecord.findings.map((f) => [f.name, f.category, f.severity, f.reviewStatus, f.correctiveAction]),
      'This report assists human safety supervisors and does not replace certified site safety audits or legal compliance inspections.'
    );
    await addReportRecord({
      projectId: activeRecord.projectId,
      reportType: 'Safety Report',
      title: activeRecord.title,
      format: 'PDF',
      summary: `${activeRecord.findings.length} finding(s) · Overall ${activeRecord.overallSeverity} (${activeRecord.sourceMode.toUpperCase()}).`,
    });
    pushToast('Report Downloaded', 'Safety PDF report saved to your device.', 'success');
  };

  return (
    <div>
      <ModuleHeader
        title="AI Safety Intelligence"
        description="Upload a construction site photograph to inspect visible PPE, scaffolding, fall, electrical, housekeeping, and equipment hazards using Gemini vision. No fake confidence scores are invented."
        actions={
          <button
            type="button"
            onClick={handleLoadDemoSample}
            className="px-4 py-2 rounded-lg border border-slate-700 hover:border-cyan-500/50 text-slate-200 text-sm font-medium transition-colors whitespace-nowrap"
          >
            Load Demo Inspection
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Panel */}
        <div className="lg:col-span-5 space-y-5">
          <div className="glow-surface rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <label className="block">
                <span className="text-xs text-slate-400">Assign to Project</span>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                >
                  <option value="general">General Site Check</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-slate-400">Inspection Title</span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Floor 3 Slab Morning Walkthrough"
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0]);
              }}
              className="relative rounded-xl border-2 border-dashed border-slate-700 hover:border-cyan-500/60 bg-[#050B16]/70 overflow-hidden cursor-pointer transition-colors min-h-[230px] flex flex-col items-center justify-center p-4"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
              {previewUrl ? (
                <>
                  <img src={previewUrl} alt="Selected construction site preview" data-cursor="inspect" className="w-full h-56 object-cover rounded-lg" />
                  {analyzing && (
                    <div className="absolute inset-0 bg-[#050B16]/60 backdrop-blur-[1px] flex flex-col items-center justify-center overflow-hidden">
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_#22d3ee] animate-scan" />
                      <Loader2 className="w-8 h-8 text-cyan-300 animate-spin mb-2" />
                      <p className="text-sm font-medium text-white">Gemini is inspecting visible site conditions…</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-6">
                  <UploadCloud className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
                  <p className="text-sm font-medium text-white">Click or drag a construction photo</p>
                  <p className="text-xs text-slate-400 mt-1">JPG, PNG, or WEBP site photographs</p>
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 leading-relaxed">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing || !previewUrl}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold text-sm transition-colors"
            >
              {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanSearch className="w-4 h-4" />}
              <span>{analyzing ? 'Analyzing Photo…' : 'Analyze with Gemini AI'}</span>
            </button>
          </div>

          {/* Inspection History */}
          <div className="glow-surface rounded-xl p-5">
            <h2 className="font-display text-base font-semibold text-white mb-3">Inspection History</h2>
            {safetyInspections.length === 0 ? (
              <p className="text-xs text-slate-400">No inspections recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {safetyInspections.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveRecordId(item.id)}
                    className={`w-full text-left py-3 px-2 rounded-lg transition-colors ${
                      activeRecord?.id === item.id ? 'bg-cyan-500/10' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-white truncate">{item.title}</p>
                      <SeverityIndicator severity={item.overallSeverity} />
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {item.findings.length} finding(s) · {item.sourceMode === 'demo' ? 'DEMO MODE' : 'Gemini AI'}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Findings Panel */}
        <div className="lg:col-span-7">
          {activeRecord ? (
            <div className="glow-surface rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className={activeRecord.sourceMode === 'demo' ? 'text-amber-300' : 'text-cyan-300'}>
                      {activeRecord.sourceMode === 'demo' ? 'DEMO DATA — Sample Illustration' : 'Gemini Multimodal Analysis'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeRecord.imageName}</span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-white mt-1">{activeRecord.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-white text-slate-950 font-semibold text-xs transition-colors shrink-0 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF Report</span>
                </button>
              </div>

              {activeRecord.imageRef && (
                <div className="rounded-xl overflow-hidden border border-slate-800 h-56">
                  <ResilientImage src={activeRecord.imageRef} alt={activeRecord.title} />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-sm font-semibold text-white">Inspection Summary</h3>
                  <SeverityIndicator severity={activeRecord.overallSeverity} prefix="Overall" />
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{activeRecord.summary}</p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-white">
                  Observed Findings ({activeRecord.findings.length})
                </h3>
                {activeRecord.findings.length === 0 ? (
                  <p className="text-sm text-slate-400">No clearly visible safety hazards were reported for this image.</p>
                ) : (
                  activeRecord.findings.map((finding, idx) => (
                    <div key={`${finding.name}-${idx}`} className="rounded-lg border border-slate-800 bg-[#071122] p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs text-slate-400">{finding.category} · Ref: {activeRecord.imageName}</p>
                          <h4 className="text-base font-semibold text-white mt-0.5">{finding.name}</h4>
                        </div>
                        <div className="flex items-center gap-3">
                          <SeverityIndicator severity={finding.severity} />
                          <button
                            type="button"
                            onClick={() => toggleReviewStatus(idx)}
                            className="px-2.5 py-1 rounded-md border border-slate-700 hover:border-cyan-500/60 text-xs text-slate-200 transition-colors"
                          >
                            {finding.reviewStatus}
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed">{finding.description}</p>
                      <p className="text-xs text-lime-300/90 pt-1">
                        Recommended action: <span className="text-slate-200">{finding.correctiveAction}</span>
                      </p>
                    </div>
                  ))
                )}
              </div>
              <ContextualChatPanel
                title="Safety AI Assistant"
                subtitle={`Scoped to "${activeRecord.title}"`}
                contextText={[
                  `Safety Inspection: ${activeRecord.title} (${activeRecord.sourceMode === 'demo' ? 'DEMO DATA' : 'Gemini AI'})`,
                  `Overall Severity: ${activeRecord.overallSeverity}`,
                  `Summary: ${activeRecord.summary}`,
                  `Findings: ${activeRecord.findings.map((f) => `${f.name} [${f.severity}, ${f.reviewStatus}]: ${f.description} -> Fix: ${f.correctiveAction}`).join(' | ')}`,
                ].join('\n')}
                suggestions={[
                  'Why is this unsafe?',
                  'What PPE is required?',
                  'How do we fix the top hazard?',
                  'Write a 2-minute briefing',
                ]}
              />

              <p className="text-xs text-slate-500 pt-2 border-t border-slate-800/70">
                Click any finding’s status button (Open / Reviewed / Resolved) to track follow-up. AI image checks assist site supervisors and never guarantee every hidden hazard is visible in one photo.
              </p>
            </div>
          ) : (
            <div className="glow-surface rounded-xl p-10 text-center text-slate-400 text-sm">
              Upload a construction photograph on the left or click “Load Demo Inspection” to view a sample report.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
