import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  Hammer,
  HardHat,
  Info,
  Loader2,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Upload,
  Wrench,
  Zap,
} from 'lucide-react';
import { SeverityLevel } from '../../types/yantrik';
import { OptimizedImageResult, formatBytes, optimizeImageFile } from '../../lib/imageOptimizer';
import { exportTableToPDF } from '../../lib/exporters';
import { TiltCard } from '../ui/TiltCard';

interface HighlightRegion {
  label: string;
  box2d: [number, number, number, number];
}

interface CrackScanResult {
  crackDetected: boolean;
  approximateLocation: string;
  crackPattern: string;
  visualSeverity: SeverityLevel;
  summary: string;
  observations: string[];
  contributingFactors: string[];
  nextSteps: string[];
  repairApproaches: string[];
  limitations: string;
  engineerDisclaimer: string;
  regions?: HighlightRegion[];
  cached?: boolean;
  sourceMode: string;
}

interface DamageDefectItem {
  type: string;
  location: string;
  severity: SeverityLevel;
  description: string;
  possibleCauses: string;
  recommendedActions: string;
}

interface DamageScanResult {
  summary: string;
  overallSeverity: SeverityLevel;
  defects: DamageDefectItem[];
  workmanshipNotes: string;
  limitations: string;
  engineerRecommendation: string;
  regions?: HighlightRegion[];
  cached?: boolean;
  sourceMode: string;
}

interface SafetyHazardItem {
  name: string;
  category: string;
  location: string;
  description: string;
  severity: SeverityLevel;
  whyItMatters: string;
  correctiveAction: string;
  requiredPPE: string;
  immediateAction: string;
  followUpInspection: string;
}

interface SafetyScanResult {
  summary: string;
  overallSeverity: SeverityLevel;
  visibilityNote: string;
  findings: SafetyHazardItem[];
  regions?: HighlightRegion[];
  cached?: boolean;
  sourceMode: string;
}

const SEV_STYLE: Record<SeverityLevel, string> = {
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  High: 'bg-orange-50 text-orange-800 border-orange-300',
  Critical: 'bg-rose-50 text-rose-700 border-rose-300',
};

const PILLARS = [
  { num: '01', title: 'Identify Visible Site Safety Hazards', bloom: 'Analyze / Evaluate', detail: 'Uses live multimodal vision to flag PPE gaps, unguarded edges, scaffolding, and housekeeping risks inside site photos.' },
  { num: '02', title: 'Examine Visible Structural Cracks', bloom: 'Analyze / Understand', detail: 'Screens crack patterns qualitatively and separates general repair ideas — never invents mm widths or load ratings.' },
  { num: '03', title: 'Estimate Materials, Costs & Schedules', bloom: 'Apply / Create', detail: 'Combines transparent engineering rules, editable INR unit rates, room-wise interior costing, and 14-stage Gantt plans.' },
  { num: '04', title: 'Communicate Through 3D Visualization', bloom: 'Create / Understand', detail: 'Renders distinct neon wireframe, realistic, blueprint, and hybrid 3D buildings and 27 interior room designs.' },
  { num: '05', title: 'Honest Reliability & Decision Support', bloom: 'Evaluate', detail: 'Clearly labels DEMO baselines, states image visibility limits honestly, and exports structured PDF/Excel reports.' },
];

function RegionOverlays({ regions }: { regions?: HighlightRegion[] }) {
  if (!regions || regions.length === 0) return null;
  const valid = regions.filter(
    (r) =>
      Array.isArray(r.box2d) &&
      r.box2d.length === 4 &&
      r.box2d.every((n) => Number.isFinite(n) && n >= 0 && n <= 1000) &&
      r.box2d[2] > r.box2d[0] &&
      r.box2d[3] > r.box2d[1]
  );
  if (valid.length === 0) return null;
  return (
    <div className="pointer-events-none absolute inset-0">
      {valid.map((r, i) => {
        const [ymin, xmin, ymax, xmax] = r.box2d;
        return (
          <div
            key={`${r.label}-${i}`}
            className="absolute border-2 border-[#21D4FD] bg-[#21D4FD]/10 rounded-sm shadow-[0_0_12px_rgba(33,212,253,0.65)]"
            style={{
              top: `${ymin / 10}%`,
              left: `${xmin / 10}%`,
              height: `${(ymax - ymin) / 10}%`,
              width: `${(xmax - xmin) / 10}%`,
            }}
          >
            <span className="absolute -top-5 left-0 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#08193A]/90 text-[#8CEBFF] whitespace-nowrap max-w-[180px] truncate">
              {r.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function ImageUploadZone({
  id,
  image,
  optimizing,
  scanning,
  elapsedSec,
  regions,
  onFile,
}: {
  id: string;
  image: OptimizedImageResult | null;
  optimizing: boolean;
  scanning: boolean;
  elapsedSec: number;
  regions?: HighlightRegion[];
  onFile: (file: File) => void;
}) {
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const cameraRef = useRef<HTMLInputElement | null>(null);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onFile(f);
    e.target.value = '';
  };

  return (
    <div className="space-y-2.5">
      <div className="relative rounded-2xl overflow-hidden border border-[#21D4FD]/35 bg-[#08193A] min-h-[240px] flex items-center justify-center">
        {image ? (
          <>
            <img
              src={image.dataUrl}
              alt="Inspection preview"
              className="w-full max-h-[360px] object-contain"
            />
            {!scanning && <RegionOverlays regions={regions} />}
            {scanning && (
              <>
                <div className="absolute inset-0 bg-[#087BFF]/15 pointer-events-none" />
                <div className="scan-laser" />
                <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-xl bg-[#08193A]/90 border border-[#21D4FD]/50 flex items-center justify-between text-[11px] font-mono text-[#8CEBFF]">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#21D4FD]" />
                    <span>Scanning photograph…</span>
                  </span>
                  <span>{elapsedSec.toFixed(1)}s</span>
                </div>
              </>
            )}
          </>
        ) : (
          <div className="text-center p-6 space-y-2">
            <ScanLine className="w-9 h-9 text-[#21D4FD] mx-auto opacity-80" />
            <p className="font-display text-sm font-semibold text-white">
              {optimizing ? 'Optimizing image for fast scan…' : 'Upload or Capture a Construction Photo'}
            </p>
            <p className="text-[11px] font-mono text-[#8CEBFF]/80">
              Auto-compressed to max 1280px JPEG before upload · JPG, PNG, WebP (max 15 MB)
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input ref={uploadRef} id={`${id}-upload`} type="file" accept="image/*" className="hidden" onChange={handleInput} />
        <input ref={cameraRef} id={`${id}-camera`} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleInput} />

        <button
          type="button"
          onClick={() => uploadRef.current?.click()}
          disabled={optimizing || scanning}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#0B2545] hover:border-[#087BFF] hover:text-[#087BFF] disabled:opacity-60"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Choose Photo</span>
        </button>
        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          disabled={optimizing || scanning}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#087BFF] hover:border-[#087BFF] disabled:opacity-60"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Camera Capture</span>
        </button>

        {image && (
          <span className="ml-auto text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
            Optimized: {formatBytes(image.originalBytes)} → {formatBytes(image.compressedBytes)} · {image.width}×{image.height}
          </span>
        )}
      </div>
    </div>
  );
}

function useElapsedTimer(running: boolean) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t0 = performance.now();
    setSec(0);
    const id = window.setInterval(() => {
      setSec((performance.now() - t0) / 1000);
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);
  return sec;
}

async function postScan<T>(url: string, body: Record<string, unknown>, timeoutMs = 45000): Promise<T> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Server responded with status ${res.status}.`);
    }
    return data as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Analysis timed out after 45 seconds. Please try a smaller or clearer image.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export const CisaScannersPage: React.FC = () => {
  // Scanner 1: Structural Crack Analysis
  const [crackImg, setCrackImg] = useState<OptimizedImageResult | null>(null);
  const [crackName, setCrackName] = useState('');
  const [crackElement, setCrackElement] = useState('RCC Beam / Column');
  const [crackNotes, setCrackNotes] = useState('');
  const [crackOpt, setCrackOpt] = useState(false);
  const [crackLoading, setCrackLoading] = useState(false);
  const [crackErr, setCrackErr] = useState<string | null>(null);
  const [crackRes, setCrackRes] = useState<CrackScanResult | null>(null);
  const [crackMs, setCrackMs] = useState<number | null>(null);
  const crackSec = useElapsedTimer(crackLoading);

  // Scanner 2: Structural Damage & Defect Analysis
  const [dmgImg, setDmgImg] = useState<OptimizedImageResult | null>(null);
  const [dmgName, setDmgName] = useState('');
  const [dmgElement, setDmgElement] = useState('Concrete Slab / Wall');
  const [dmgNotes, setDmgNotes] = useState('');
  const [dmgOpt, setDmgOpt] = useState(false);
  const [dmgLoading, setDmgLoading] = useState(false);
  const [dmgErr, setDmgErr] = useState<string | null>(null);
  const [dmgRes, setDmgRes] = useState<DamageScanResult | null>(null);
  const [dmgMs, setDmgMs] = useState<number | null>(null);
  const dmgSec = useElapsedTimer(dmgLoading);

  // Scanner 3: Construction Safety Analysis
  const [safeImg, setSafeImg] = useState<OptimizedImageResult | null>(null);
  const [safeName, setSafeName] = useState('');
  const [safeCtx, setSafeCtx] = useState('');
  const [safeOpt, setSafeOpt] = useState(false);
  const [safeLoading, setSafeLoading] = useState(false);
  const [safeErr, setSafeErr] = useState<string | null>(null);
  const [safeRes, setSafeRes] = useState<SafetyScanResult | null>(null);
  const [safeMs, setSafeMs] = useState<number | null>(null);
  const safeSec = useElapsedTimer(safeLoading);

  const [activeScanner, setActiveScanner] = useState<'crack' | 'damage' | 'safety'>('crack');

  const handleLoadFile = async (
    file: File,
    setOpt: (v: boolean) => void,
    setImg: (r: OptimizedImageResult | null) => void,
    setName: (n: string) => void,
    setErr: (e: string | null) => void,
    clearRes: () => void
  ) => {
    setOpt(true);
    setErr(null);
    clearRes();
    try {
      const optimized = await optimizeImageFile(file);
      setImg(optimized);
      setName(file.name);
    } catch (err) {
      setImg(null);
      setErr(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setOpt(false);
    }
  };

  const runCrackScan = async () => {
    if (!crackImg) return;
    setCrackLoading(true);
    setCrackErr(null);
    setCrackRes(null);
    const t0 = performance.now();
    try {
      const data = await postScan<CrackScanResult>('/api/ai/crack-inspect', {
        imageData: crackImg.dataUrl,
        imageName: crackName,
        imageHash: crackImg.hash,
        elementType: crackElement,
        notes: crackNotes,
      });
      setCrackRes(data);
      setCrackMs(Math.round(performance.now() - t0));
    } catch (err) {
      setCrackErr(err instanceof Error ? err.message : 'Crack scan failed.');
    } finally {
      setCrackLoading(false);
    }
  };

  const runDamageScan = async () => {
    if (!dmgImg) return;
    setDmgLoading(true);
    setDmgErr(null);
    setDmgRes(null);
    const t0 = performance.now();
    try {
      const data = await postScan<DamageScanResult>('/api/ai/damage-inspect', {
        imageData: dmgImg.dataUrl,
        imageName: dmgName,
        imageHash: dmgImg.hash,
        elementType: dmgElement,
        notes: dmgNotes,
      });
      setDmgRes(data);
      setDmgMs(Math.round(performance.now() - t0));
    } catch (err) {
      setDmgErr(err instanceof Error ? err.message : 'Damage scan failed.');
    } finally {
      setDmgLoading(false);
    }
  };

  const runSafetyScan = async () => {
    if (!safeImg) return;
    setSafeLoading(true);
    setSafeErr(null);
    setSafeRes(null);
    const t0 = performance.now();
    try {
      const data = await postScan<SafetyScanResult>('/api/ai/safety-inspect', {
        imageData: safeImg.dataUrl,
        imageName: safeName,
        imageHash: safeImg.hash,
        projectContext: safeCtx,
      });
      setSafeRes(data);
      setSafeMs(Math.round(performance.now() - t0));
    } catch (err) {
      setSafeErr(err instanceof Error ? err.message : 'Safety scan failed.');
    } finally {
      setSafeLoading(false);
    }
  };

  const exportCrackPDF = () => {
    if (!crackRes) return;
    exportTableToPDF(
      `YANTRIK_Crack_Report_${Date.now()}`,
      'Structural Crack Screening',
      `${crackElement} · ${crackRes.visualSeverity} Visual Severity`,
      `${crackRes.summary} | Location: ${crackRes.approximateLocation} | Pattern: ${crackRes.crackPattern}`,
      ['Section', 'Details'],
      [
        ['Observations', crackRes.observations.join(' • ')],
        ['Possible Causes', crackRes.contributingFactors.join(' • ')],
        ['Next Steps', crackRes.nextSteps.join(' • ')],
        ['General Repair Approaches (Non-Prescriptive)', crackRes.repairApproaches.join(' • ')],
        ['Limitations', crackRes.limitations],
      ],
      crackRes.engineerDisclaimer
    );
  };

  const exportDamagePDF = () => {
    if (!dmgRes) return;
    exportTableToPDF(
      `YANTRIK_Damage_Defect_Report_${Date.now()}`,
      'Structural Damage & Defect Report',
      `${dmgElement} · ${dmgRes.overallSeverity} Severity`,
      `${dmgRes.summary} | Workmanship Notes: ${dmgRes.workmanshipNotes}`,
      ['Defect Type', 'Location', 'Severity', 'Description', 'Possible Causes', 'Recommended Actions'],
      dmgRes.defects.map((d) => [d.type, d.location, d.severity, d.description, d.possibleCauses, d.recommendedActions]),
      `${dmgRes.limitations} ${dmgRes.engineerRecommendation}`
    );
  };

  const exportSafetyPDF = () => {
    if (!safeRes) return;
    exportTableToPDF(
      `YANTRIK_Safety_Report_${Date.now()}`,
      'Construction Safety Analysis',
      `Overall Risk: ${safeRes.overallSeverity}`,
      safeRes.summary,
      ['Hazard', 'Location', 'Risk', 'Why It Matters', 'Precaution', 'Required PPE', 'Immediate Action', 'Follow-Up'],
      safeRes.findings.map((f) => [
        f.name,
        f.location,
        f.severity,
        f.whyItMatters,
        f.correctiveAction,
        f.requiredPPE,
        f.immediateAction,
        f.followUpInspection,
      ]),
      `${safeRes.visibilityNote} Photo analysis alone cannot confirm that an entire site is safe.`
    );
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">
            Index 12 · CISA — Fast Multimodal Inspection
          </p>
          <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
            Construction Image &amp; Safety Analysis
          </h1>
          <p className="text-sm text-[#36567D] mt-1.5 max-w-3xl">
            Three dedicated fast AI scanners — Crack Screening, Structural Damage &amp; Defects, and Site Safety — with client-side compression, response caching, optional visual region highlights, and downloadable PDF reports.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-mono text-emerald-700 shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span>No Fabricated Measurements</span>
        </span>
      </div>

      {/* 3 Separate Scanner Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { id: 'crack' as const, num: 'SCANNER 01', title: 'Structural Crack Analysis', sub: 'Pattern, location, causes, next steps & separate repair ideas.', icon: ScanLine, done: Boolean(crackRes) },
          { id: 'damage' as const, num: 'SCANNER 02', title: 'Structural Damage & Defects', sub: 'Spalling, exposed rebar, honeycombing, seepage & deformation.', icon: Hammer, done: Boolean(dmgRes) },
          { id: 'safety' as const, num: 'SCANNER 03', title: 'Construction Safety Analysis', sub: 'PPE gaps, heights, scaffolds & 8-point hazard reports.', icon: HardHat, done: Boolean(safeRes) },
        ].map((card) => {
          const Icon = card.icon;
          const active = activeScanner === card.id;
          return (
            <TiltCard key={card.id}>
              <button
                type="button"
                onClick={() => setActiveScanner(card.id)}
                className={`w-full text-left rounded-2xl p-5 border transition-all h-full flex flex-col gap-2 ${
                  active
                    ? 'bg-gradient-to-br from-[#087BFF] to-[#009EE8] text-white border-[#087BFF] shadow-[0_14px_32px_rgba(8,123,255,0.28)]'
                    : 'lightning-card text-[#0B2545]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-[10px] font-bold ${active ? 'text-sky-100' : 'text-[#087BFF]'}`}>{card.num}</span>
                  {card.done ? (
                    <span className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded ${active ? 'bg-white/25 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                      <CheckCircle2 className="w-3 h-3" /> Report Ready
                    </span>
                  ) : (
                    <Icon className={`w-5 h-5 ${active ? 'text-[#8CEBFF]' : 'text-[#087BFF]'}`} />
                  )}
                </div>
                <h2 className={`font-display text-base font-bold ${active ? 'text-white' : 'text-[#0B2545]'}`}>{card.title}</h2>
                <p className={`text-xs leading-relaxed ${active ? 'text-sky-50' : 'text-[#36567D]'}`}>{card.sub}</p>
              </button>
            </TiltCard>
          );
        })}
      </div>

      {/* SCANNER 1 — CRACKS */}
      {activeScanner === 'crack' && (
        <div className="lightning-card rounded-2xl p-5 sm:p-6 space-y-5 border-[#087BFF]/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-hero text-xl font-bold text-[#0B2545]">Scanner 01 · Structural Crack Analysis</h2>
              <p className="text-xs text-[#36567D]">Qualitative visual crack screening only — never estimates mm width or load capacity from photos.</p>
            </div>
            {crackRes && (
              <button type="button" onClick={exportCrackPDF} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#087BFF]/40 text-xs font-bold text-[#087BFF] hover:bg-sky-50">
                <Download className="w-3.5 h-3.5" /> Download PDF Report
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 space-y-3">
              <ImageUploadZone
                id="cisa-crack"
                image={crackImg}
                optimizing={crackOpt}
                scanning={crackLoading}
                elapsedSec={crackSec}
                regions={crackRes?.regions}
                onFile={(f) => handleLoadFile(f, setCrackOpt, setCrackImg, setCrackName, setCrackErr, () => setCrackRes(null))}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select value={crackElement} onChange={(e) => setCrackElement(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]">
                  <option>RCC Beam / Column</option>
                  <option>Concrete Slab</option>
                  <option>Load-Bearing Wall</option>
                  <option>Plaster / Masonry Partition</option>
                  <option>Foundation / Plinth</option>
                </select>
                <input value={crackNotes} onChange={(e) => setCrackNotes(e.target.value)} placeholder="Optional context (age, location)…" className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]" />
              </div>
              <button
                type="button"
                onClick={runCrackScan}
                disabled={!crackImg || crackLoading || crackOpt}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm disabled:opacity-50"
              >
                {crackLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                <span>{crackLoading ? 'Running Fast Crack Scan…' : 'Analyze Structural Cracks'}</span>
              </button>
              {crackErr && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">{crackErr}</div>}
            </div>

            <div className="lg:col-span-6 space-y-3">
              {!crackRes ? (
                <div className="rounded-2xl bg-sky-50/70 border border-dashed border-sky-300 p-8 text-center text-xs text-[#36567D]">
                  Upload a structural surface photo and click <strong>Analyze Structural Cracks</strong> to generate a real visual screening report.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`px-2.5 py-1 rounded-lg border font-bold ${SEV_STYLE[crackRes.visualSeverity]}`}>
                      Severity: {crackRes.visualSeverity}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-[#0B2545] font-mono">
                      Crack Visible: {crackRes.crackDetected ? 'Yes' : 'Not clearly visible'}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-sky-200 font-mono text-[#087BFF]">
                      {crackRes.crackPattern}
                    </span>
                    {crackMs !== null && (
                      <span className="ml-auto text-[10px] font-mono text-[#55749B]">
                        {(crackMs / 1000).toFixed(2)}s{crackRes.cached ? ' (cached)' : ''}
                      </span>
                    )}
                  </div>

                  <div className="rounded-xl bg-white border border-sky-200 p-3.5 text-xs text-[#0B2545] space-y-1.5">
                    <p><strong>Location:</strong> {crackRes.approximateLocation}</p>
                    <p>{crackRes.summary}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-white border border-sky-200 p-3">
                      <p className="font-mono text-[10px] uppercase font-bold text-[#087BFF] mb-1">Observations</p>
                      <ul className="list-disc pl-4 space-y-1 text-[#36567D]">{crackRes.observations.map((o, i) => <li key={i}>{o}</li>)}</ul>
                    </div>
                    <div className="rounded-xl bg-white border border-sky-200 p-3">
                      <p className="font-mono text-[10px] uppercase font-bold text-[#087BFF] mb-1">Possible Causes</p>
                      <ul className="list-disc pl-4 space-y-1 text-[#36567D]">{crackRes.contributingFactors.map((o, i) => <li key={i}>{o}</li>)}</ul>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white border border-sky-200 p-3 text-xs">
                    <p className="font-mono text-[10px] uppercase font-bold text-[#0B2545] mb-1">Recommended Next Steps</p>
                    <ul className="list-disc pl-4 space-y-1 text-[#36567D]">{crackRes.nextSteps.map((o, i) => <li key={i}>{o}</li>)}</ul>
                  </div>

                  {/* Separate Repair Approaches Section */}
                  <div className="rounded-xl bg-indigo-50/80 border border-indigo-200 p-3.5 text-xs space-y-1.5">
                    <p className="font-display font-bold text-[#4942D4] inline-flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5" /> General Repair Approaches (Non-Prescriptive)
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-[#2C4B72]">{crackRes.repairApproaches.map((o, i) => <li key={i}>{o}</li>)}</ul>
                  </div>

                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900 space-y-1">
                    <p><strong>Limitations:</strong> {crackRes.limitations}</p>
                    <p><strong>Engineer Note:</strong> {crackRes.engineerDisclaimer}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SCANNER 2 — DAMAGE & DEFECTS */}
      {activeScanner === 'damage' && (
        <div className="lightning-card rounded-2xl p-5 sm:p-6 space-y-5 border-[#087BFF]/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-hero text-xl font-bold text-[#0B2545]">Scanner 02 · Structural Damage &amp; Defect Analysis</h2>
              <p className="text-xs text-[#36567D]">Detects visible spalling, exposed reinforcement, honeycombing, seepage/dampness, deterioration, deformation &amp; workmanship issues.</p>
            </div>
            {dmgRes && (
              <button type="button" onClick={exportDamagePDF} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#087BFF]/40 text-xs font-bold text-[#087BFF] hover:bg-sky-50">
                <Download className="w-3.5 h-3.5" /> Download PDF Report
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 space-y-3">
              <ImageUploadZone
                id="cisa-damage"
                image={dmgImg}
                optimizing={dmgOpt}
                scanning={dmgLoading}
                elapsedSec={dmgSec}
                regions={dmgRes?.regions}
                onFile={(f) => handleLoadFile(f, setDmgOpt, setDmgImg, setDmgName, setDmgErr, () => setDmgRes(null))}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select value={dmgElement} onChange={(e) => setDmgElement(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]">
                  <option>Concrete Slab / Wall</option>
                  <option>RCC Column / Beam</option>
                  <option>Ceiling / Soffit</option>
                  <option>Exterior Facade</option>
                  <option>Basement / Retaining Wall</option>
                </select>
                <input value={dmgNotes} onChange={(e) => setDmgNotes(e.target.value)} placeholder="Optional defect notes…" className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]" />
              </div>
              <button
                type="button"
                onClick={runDamageScan}
                disabled={!dmgImg || dmgLoading || dmgOpt}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm disabled:opacity-50"
              >
                {dmgLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                <span>{dmgLoading ? 'Scanning Damage & Defects…' : 'Analyze Structural Damage & Defects'}</span>
              </button>
              {dmgErr && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">{dmgErr}</div>}
            </div>

            <div className="lg:col-span-6 space-y-3">
              {!dmgRes ? (
                <div className="rounded-2xl bg-sky-50/70 border border-dashed border-sky-300 p-8 text-center text-xs text-[#36567D]">
                  Upload a building photo to inspect visible spalling, exposed rebar, seepage, honeycombing, or deterioration.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`px-2.5 py-1 rounded-lg border font-bold ${SEV_STYLE[dmgRes.overallSeverity]}`}>
                      Overall: {dmgRes.overallSeverity}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-[#0B2545] font-mono">
                      {dmgRes.defects.length} visible finding(s)
                    </span>
                    {dmgMs !== null && (
                      <span className="ml-auto text-[10px] font-mono text-[#55749B]">
                        {(dmgMs / 1000).toFixed(2)}s{dmgRes.cached ? ' (cached)' : ''}
                      </span>
                    )}
                  </div>

                  <p className="rounded-xl bg-white border border-sky-200 p-3.5 text-xs text-[#0B2545]">{dmgRes.summary}</p>

                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {dmgRes.defects.map((d, idx) => (
                      <div key={idx} className="rounded-xl bg-white border border-sky-200 p-3.5 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-[#0B2545]">{d.type}</span>
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${SEV_STYLE[d.severity]}`}>{d.severity}</span>
                        </div>
                        <p className="text-[11px] font-mono text-[#087BFF]">Location: {d.location}</p>
                        <p className="text-[#36567D]">{d.description}</p>
                        <p className="text-[#36567D]"><strong>Possible Causes:</strong> {d.possibleCauses}</p>
                        <p className="text-[#0B2545]"><strong>Action:</strong> {d.recommendedActions}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs text-[#36567D]">
                    <strong className="text-[#0B2545]">Workmanship Indicators:</strong> {dmgRes.workmanshipNotes}
                  </div>
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900 space-y-1">
                    <p><strong>Limitations:</strong> {dmgRes.limitations}</p>
                    <p><strong>Professional Evaluation:</strong> {dmgRes.engineerRecommendation}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SCANNER 3 — CONSTRUCTION SAFETY */}
      {activeScanner === 'safety' && (
        <div className="lightning-card rounded-2xl p-5 sm:p-6 space-y-5 border-[#087BFF]/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-hero text-xl font-bold text-[#0B2545]">Scanner 03 · Construction Safety Analysis</h2>
              <p className="text-xs text-[#36567D]">Checks PPE, fall risks, edges, scaffolds, debris, electrical &amp; equipment hazards with 8-point reporting. Never certifies a site safe from one photo.</p>
            </div>
            {safeRes && (
              <button type="button" onClick={exportSafetyPDF} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#087BFF]/40 text-xs font-bold text-[#087BFF] hover:bg-sky-50">
                <Download className="w-3.5 h-3.5" /> Download PDF Report
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-3">
              <ImageUploadZone
                id="cisa-safety"
                image={safeImg}
                optimizing={safeOpt}
                scanning={safeLoading}
                elapsedSec={safeSec}
                regions={safeRes?.regions}
                onFile={(f) => handleLoadFile(f, setSafeOpt, setSafeImg, setSafeName, setSafeErr, () => setSafeRes(null))}
              />
              <input value={safeCtx} onChange={(e) => setSafeCtx(e.target.value)} placeholder="Optional site activity context (e.g., slab pour, scaffolding)…" className="w-full px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs text-[#0B2545]" />
              <button
                type="button"
                onClick={runSafetyScan}
                disabled={!safeImg || safeLoading || safeOpt}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#00B8F4] text-white font-display font-bold text-xs shadow-sm disabled:opacity-50"
              >
                {safeLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
                <span>{safeLoading ? 'Running Safety Scan…' : 'Analyze Site Safety'}</span>
              </button>
              {safeErr && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">{safeErr}</div>}
            </div>

            <div className="lg:col-span-7 space-y-3">
              {!safeRes ? (
                <div className="rounded-2xl bg-sky-50/70 border border-dashed border-sky-300 p-8 text-center text-xs text-[#36567D]">
                  Upload a site photograph to generate an 8-point safety hazard and PPE screening report.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`px-2.5 py-1 rounded-lg border font-bold ${SEV_STYLE[safeRes.overallSeverity]}`}>
                      Overall Risk: {safeRes.overallSeverity}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-[#0B2545] font-mono">
                      {safeRes.findings.length} hazard(s) flagged
                    </span>
                    {safeMs !== null && (
                      <span className="ml-auto text-[10px] font-mono text-[#55749B]">
                        {(safeMs / 1000).toFixed(2)}s{safeRes.cached ? ' (cached)' : ''}
                      </span>
                    )}
                  </div>

                  <p className="rounded-xl bg-white border border-sky-200 p-3.5 text-xs text-[#0B2545]">{safeRes.summary}</p>

                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                    {safeRes.findings.map((h, i) => (
                      <div key={i} className="rounded-xl bg-white border border-sky-200 p-4 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-[#0B2545] inline-flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-amber-600" />
                            <span>{h.name}</span>
                          </h3>
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${SEV_STYLE[h.severity]}`}>{h.severity}</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1 border-t border-sky-100">
                          <p><strong className="text-[#0B2545]">Location:</strong> <span className="text-[#36567D]">{h.location}</span></p>
                          <p><strong className="text-[#0B2545]">Required PPE:</strong> <span className="text-[#087BFF] font-medium">{h.requiredPPE}</span></p>
                          <p><strong className="text-[#0B2545]">Why It Matters:</strong> <span className="text-[#36567D]">{h.whyItMatters}</span></p>
                          <p><strong className="text-[#0B2545]">Precaution:</strong> <span className="text-[#36567D]">{h.correctiveAction}</span></p>
                          <p><strong className="text-[#0B2545]">Immediate Action:</strong> <span className="text-rose-700">{h.immediateAction}</span></p>
                          <p><strong className="text-[#0B2545]">Follow-Up Inspection:</strong> <span className="text-[#36567D]">{h.followUpInspection}</span></p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900 flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong>Visibility &amp; Safety Limit:</strong> {safeRes.visibilityNote} Photo screening cannot confirm unseen areas or prove a construction site is safe.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Preserved 5 Academic Project Objectives */}
      <section className="space-y-3 pt-4 border-t border-sky-200">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Academic Alignment</p>
          <h2 className="font-hero text-xl sm:text-2xl font-bold text-[#0B2545] mt-0.5">
            Five Core Project Objectives
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
          {PILLARS.map((p) => (
            <div key={p.num} className="lightning-card rounded-2xl p-4 space-y-2 flex flex-col">
              <div className="flex items-center justify-between">
                <span className="font-hero text-xl font-bold text-[#087BFF]">{p.num}</span>
                <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-indigo-50 text-[#4942D4] border border-indigo-200">{p.bloom}</span>
              </div>
              <h3 className="font-display text-sm font-bold text-[#0B2545]">{p.title}</h3>
              <p className="text-xs text-[#36567D] leading-relaxed">{p.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
