import React, { useState } from 'react';
import { Loader2, Plus, Sparkles } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader } from '../ui/MotionPrimitives';

export const MonitoringModule: React.FC = () => {
  const { projects, siteLogs, addSiteLog, pushToast } = useWorkspace();
  const [generatingId, setGeneratingId] = useState(false);

  const [form, setForm] = useState({
    projectId: projects[0]?.id || 'general',
    date: new Date().toISOString().slice(0, 10),
    completedWork: '',
    pendingWork: '',
    workforce: 24,
    equipment: '',
    deliveries: '',
    observations: '',
    delays: '',
  });

  const handleSave = async (e: React.FormEvent, withAISummary = false) => {
    e.preventDefault();
    if (!form.completedWork.trim()) {
      pushToast('Missing Work Log', 'Describe the work completed today before saving.', 'warning');
      return;
    }

    let aiSummary = '';
    if (withAISummary) {
      setGeneratingId(true);
      try {
        const res = await fetch('/api/ai/site-summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (res.ok && data.summary) {
          aiSummary = data.summary;
        } else {
          pushToast('AI Summary Notice', data.error || 'Saved log without AI summary.', 'warning');
        }
      } catch {
        pushToast('AI Summary Notice', 'Could not reach Gemini; saved raw site log.', 'warning');
      } finally {
        setGeneratingId(false);
      }
    }

    await addSiteLog({ ...form, aiSummary });
    setForm({
      ...form,
      completedWork: '',
      pendingWork: '',
      equipment: '',
      deliveries: '',
      observations: '',
      delays: '',
    });
  };

  return (
    <div>
      <ModuleHeader
        title="Site Monitoring & Digital Diary"
        description="Record daily completed work, pending tasks, workforce count, equipment, deliveries, site observations, and delays."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={(e) => handleSave(e, false)} className="lg:col-span-5 glow-surface rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">Log Daily Site Entry</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="block col-span-2">
              <span className="text-xs text-slate-400">Project</span>
              <select
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
              >
                <option value="general">General Site</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Date</span>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white" />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Workforce Count</span>
              <input type="number" min={0} value={form.workforce} onChange={(e) => setForm({ ...form, workforce: Number(e.target.value) })} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums" />
            </label>
          </div>
          <label className="block">
            <span className="text-xs text-slate-400">Completed Work Today *</span>
            <textarea required rows={3} value={form.completedWork} onChange={(e) => setForm({ ...form, completedWork: e.target.value })} placeholder="e.g., Finished first floor column shuttering and poured 12 m³ M25 concrete." className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white" />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Pending Work</span>
            <textarea rows={2} value={form.pendingWork} onChange={(e) => setForm({ ...form, pendingWork: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white" />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Equipment On Site</span>
            <input value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value })} placeholder="e.g., 1 Concrete Mixer, 2 Vibrators" className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white" />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Material Deliveries</span>
            <input value={form.deliveries} onChange={(e) => setForm({ ...form, deliveries: e.target.value })} placeholder="e.g., 200 bags cement, 2 loads sand" className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white" />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Observations &amp; Comments</span>
            <input value={form.observations} onChange={(e) => setForm({ ...form, observations: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white" />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Delays (if any)</span>
            <input value={form.delays} onChange={(e) => setForm({ ...form, delays: e.target.value })} placeholder="e.g., Rain halt for 90 minutes" className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white" />
          </label>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button type="submit" className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-white text-slate-950 font-semibold text-sm">
              <Plus className="w-4 h-4" />
              <span>Save Entry</span>
            </button>
            <button
              type="button"
              disabled={generatingId}
              onClick={(e) => handleSave(e, true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm disabled:opacity-60"
            >
              {generatingId ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Save &amp; AI Summarize</span>
            </button>
          </div>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">Daily Activity Timeline ({siteLogs.length})</h2>
          {siteLogs.length === 0 ? (
            <div className="glow-surface rounded-xl p-10 text-center text-sm text-slate-400">
              No site diary entries recorded yet. Add your first daily progress log on the left.
            </div>
          ) : (
            siteLogs.map((log) => {
              const projName = projects.find((p) => p.id === log.projectId)?.name || 'General Site';
              return (
                <div key={log.id} className="glow-surface rounded-xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                    <div>
                      <p className="font-mono text-xs text-cyan-300">{log.date}</p>
                      <h3 className="text-base font-semibold text-white">{projName}</h3>
                    </div>
                    <span className="text-xs font-mono text-slate-300 tabular-nums">{log.workforce} workers on site</span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed"><strong className="text-white">Completed:</strong> {log.completedWork}</p>
                  {log.pendingWork && <p className="text-xs text-slate-300"><strong className="text-slate-100">Pending:</strong> {log.pendingWork}</p>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-400">
                    {log.equipment && <p><span className="text-slate-200">Equipment:</span> {log.equipment}</p>}
                    {log.deliveries && <p><span className="text-slate-200">Deliveries:</span> {log.deliveries}</p>}
                    {log.observations && <p><span className="text-slate-200">Observations:</span> {log.observations}</p>}
                    {log.delays && <p className="text-amber-300">Delays: {log.delays}</p>}
                  </div>
                  {log.aiSummary && (
                    <div className="rounded-lg bg-[#09162B] border border-cyan-500/25 p-3 text-xs text-cyan-100/90 leading-relaxed">
                      <span className="font-semibold text-cyan-300">Summary: </span>
                      {log.aiSummary}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
