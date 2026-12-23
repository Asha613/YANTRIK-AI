import React, { useMemo, useState } from 'react';
import { Loader2, Plus, Sparkles, Trash2, X, Flag } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader, SeverityIndicator } from '../ui/MotionPrimitives';
import { TaskPriority, TaskStatus } from '../../types/yantrik';

type ViewMode = 'gantt' | 'kanban' | 'calendar' | 'timeline';

export const PlannerModule: React.FC = () => {
  const { projects, tasks, addTask, updateTask, deleteTask, pushToast } = useWorkspace();
  const [view, setView] = useState<ViewMode>('gantt');
  const [projectFilter, setProjectFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<{ overview: string; suggestions: { title: string; priority: string; detail: string }[] } | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  const [form, setForm] = useState({
    projectId: projects[0]?.id || 'general',
    title: '',
    phase: 'Superstructure',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '2027-01-30',
    assignee: '',
    progress: 0,
    priority: 'Medium' as TaskPriority,
    status: 'Not Started' as TaskStatus,
    dependency: '',
    milestone: false,
  });

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => projectFilter === 'All' || t.projectId === projectFilter)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [tasks, projectFilter]);

  // Gantt time span
  const ganttBounds = useMemo(() => {
    if (filteredTasks.length === 0) return { min: Date.now(), max: Date.now() + 86400000 * 90 };
    const starts = filteredTasks.map((t) => new Date(t.startDate).getTime()).filter(Number.isFinite);
    const ends = filteredTasks.map((t) => new Date(t.endDate).getTime()).filter(Number.isFinite);
    const min = Math.min(...starts);
    const max = Math.max(...ends, min + 86400000 * 30);
    return { min, max };
  }, [filteredTasks]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addTask(form);
    setModalOpen(false);
    setForm({ ...form, title: '', dependency: '', assignee: '' });
  };

  const handleAskAI = async () => {
    if (filteredTasks.length === 0) {
      pushToast('Add Tasks First', 'Enter at least one task before requesting schedule advice.', 'warning');
      return;
    }
    setLoadingAI(true);
    try {
      const projectSummary = filteredTasks
        .map((t) => `${t.title} [${t.phase}] (${t.startDate} to ${t.endDate}) — Status: ${t.status}, Progress: ${t.progress}%, Priority: ${t.priority}, Depends on: ${t.dependency || 'None'}`)
        .join('\n');
      const res = await fetch('/api/ai/schedule-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectSummary }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast('AI Suggestions Unavailable', data.error || 'Could not reach Gemini.', 'warning');
        return;
      }
      setAiSuggestions(data);
      pushToast('Suggestions Ready', 'Review scheduling recommendations below.', 'success');
    } catch {
      pushToast('Network Error', 'Unable to fetch scheduling suggestions.', 'error');
    } finally {
      setLoadingAI(false);
    }
  };

  const calendarGroups = useMemo(() => {
    const groups: Record<string, typeof filteredTasks> = {};
    filteredTasks.forEach((t) => {
      const monthKey = t.endDate.slice(0, 7) || 'Unscheduled';
      groups[monthKey] = groups[monthKey] || [];
      groups[monthKey].push(t);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredTasks]);

  return (
    <div>
      <ModuleHeader
        title="Smart Project Planner"
        description="Manage construction phases, milestones, dependencies, and assignees across Gantt chart, Kanban board, Calendar, and Progress Timeline views."
        actions={
          <>
            <button
              type="button"
              onClick={handleAskAI}
              disabled={loadingAI}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 text-sm font-medium whitespace-nowrap"
            >
              {loadingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>AI Schedule Advice</span>
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#0A1426] border border-slate-800">
          {([
            ['gantt', 'Gantt Chart'],
            ['kanban', 'Kanban Board'],
            ['calendar', 'Calendar'],
            ['timeline', 'Timeline'],
          ] as [ViewMode, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                view === id ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="px-3.5 py-2 rounded-lg bg-[#0A1426] border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
        >
          <option value="All">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* AI Suggestions */}
      {aiSuggestions && (
        <div className="mb-6 rounded-xl border border-cyan-500/30 bg-[#09162B] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-cyan-200">Gemini Scheduling Recommendations</h2>
            <button type="button" onClick={() => setAiSuggestions(null)} className="text-xs text-slate-400 hover:text-white">
              Dismiss
            </button>
          </div>
          <p className="text-sm text-slate-200">{aiSuggestions.overview}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {aiSuggestions.suggestions.map((s, idx) => (
              <div key={idx} className="rounded-lg bg-[#060E1C] border border-slate-800 p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-sm font-semibold text-white">{s.title}</p>
                  <SeverityIndicator severity={(s.priority as TaskPriority) || 'Medium'} />
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{s.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gantt Chart */}
      {view === 'gantt' && (
        <div className="glow-surface rounded-xl p-6 overflow-x-auto">
          <div className="min-w-[680px] space-y-4">
            <div className="grid grid-cols-12 text-xs text-slate-400 pb-2 border-b border-slate-800">
              <div className="col-span-4">Task &amp; Phase</div>
              <div className="col-span-6 flex justify-between font-mono">
                <span>{new Date(ganttBounds.min).toISOString().slice(0, 10)}</span>
                <span>{new Date(ganttBounds.max).toISOString().slice(0, 10)}</span>
              </div>
              <div className="col-span-2 text-right">Status</div>
            </div>
            {filteredTasks.map((t) => {
              const span = Math.max(1, ganttBounds.max - ganttBounds.min);
              const leftPct = Math.max(0, Math.min(92, ((new Date(t.startDate).getTime() - ganttBounds.min) / span) * 100));
              const widthPct = Math.max(6, Math.min(100 - leftPct, ((new Date(t.endDate).getTime() - new Date(t.startDate).getTime()) / span) * 100));
              const barColor =
                t.status === 'Completed'
                  ? 'bg-lime-400'
                  : t.status === 'Delayed'
                  ? 'bg-rose-400'
                  : t.status === 'In Progress'
                  ? 'bg-cyan-400'
                  : 'bg-slate-500';
              return (
                <div key={t.id} className="grid grid-cols-12 items-center gap-3">
                  <div className="col-span-4 min-w-0">
                    <p className="text-sm font-medium text-white truncate flex items-center gap-1.5">
                      {t.milestone && <Flag className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                      <span className="truncate">{t.title}</span>
                    </p>
                    <p className="text-xs text-slate-400 truncate">{t.phase} · {t.assignee || 'Unassigned'}</p>
                  </div>
                  <div className="col-span-6 h-7 rounded bg-[#050B16] relative overflow-hidden">
                    <div
                      className={`h-full rounded ${barColor}/85 flex items-center px-2`}
                      style={{ marginLeft: `${leftPct}%`, width: `${widthPct}%` }}
                    >
                      <span className="text-[11px] font-mono font-semibold text-slate-950 truncate">{t.progress}%</span>
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <span className="text-xs text-slate-300">{t.status}</span>
                    <button type="button" onClick={() => deleteTask(t.id)} className="text-slate-500 hover:text-rose-400" aria-label="Delete task">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Kanban Board */}
      {view === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {(['Not Started', 'In Progress', 'Delayed', 'Completed'] as TaskStatus[]).map((col) => {
            const items = filteredTasks.filter((t) => t.status === col);
            return (
              <div key={col} className="glow-surface rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className="text-sm font-semibold text-white">{col}</h3>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">{items.length}</span>
                </div>
                {items.map((t) => (
                  <div key={t.id} className="rounded-lg bg-[#071122] border border-slate-800 p-3.5 space-y-2">
                    <p className="text-sm font-medium text-white">{t.title}</p>
                    <p className="text-xs text-slate-400">{t.phase} · {t.endDate}</p>
                    <div className="flex items-center justify-between">
                      <SeverityIndicator severity={t.priority} />
                      <select
                        value={t.status}
                        onChange={(e) =>
                          updateTask(t.id, {
                            status: e.target.value as TaskStatus,
                            progress: e.target.value === 'Completed' ? 100 : t.progress,
                          })
                        }
                        className="text-xs bg-[#050B16] border border-slate-700 rounded px-1.5 py-1 text-slate-200"
                      >
                        <option>Not Started</option>
                        <option>In Progress</option>
                        <option>Delayed</option>
                        <option>Completed</option>
                      </select>
                    </div>
                  </div>
                ))}
                {items.length === 0 && <p className="text-xs text-slate-500 py-4 text-center">No tasks here</p>}
              </div>
            );
          })}
        </div>
      )}

      {/* Calendar View */}
      {view === 'calendar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {calendarGroups.map(([month, items]) => (
            <div key={month} className="glow-surface rounded-xl p-5">
              <h3 className="font-display text-base font-semibold text-cyan-300 mb-3 font-mono">{month}</h3>
              <div className="space-y-3">
                {items.map((t) => (
                  <div key={t.id} className="pb-3 border-b border-slate-800/70 last:border-0">
                    <p className="text-xs font-mono text-slate-400">Due {t.endDate}</p>
                    <p className="text-sm font-medium text-white mt-0.5">{t.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{t.status} · {t.assignee || 'Unassigned'}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Timeline View */}
      {view === 'timeline' && (
        <div className="glow-surface rounded-xl p-6">
          <div className="space-y-6">
            {filteredTasks.map((t) => (
              <div key={t.id} className="flex items-start gap-4 pb-5 border-b border-slate-800/70 last:border-0">
                <div className="w-28 shrink-0 font-mono text-xs text-cyan-300 tabular-nums pt-0.5">
                  {t.startDate}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-white">{t.title}</h3>
                    <SeverityIndicator severity={t.priority} />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {t.phase} · Ends {t.endDate} · Depends on: {t.dependency || 'None'} · Assigned: {t.assignee || 'Unassigned'}
                  </p>
                  <div className="mt-2.5 h-2 max-w-md rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${t.status === 'Delayed' ? 'bg-rose-400' : 'bg-gradient-to-r from-cyan-500 to-lime-400'}`}
                      style={{ width: `${t.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#091326] border border-slate-700 rounded-2xl w-full max-w-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold text-white">Add Schedule Task</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <label className="block">
                <span className="text-xs text-slate-300">Task Name *</span>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-slate-300">Project</span>
                  <select
                    value={form.projectId}
                    onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
                  >
                    <option value="general">General</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Phase</span>
                  <input
                    value={form.phase}
                    onChange={(e) => setForm({ ...form, phase: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Start Date</span>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">End Date</span>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Assigned Engineer / Team</span>
                  <input
                    value={form.assignee}
                    onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Dependency</span>
                  <input
                    value={form.dependency}
                    onChange={(e) => setForm({ ...form, dependency: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Priority</span>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
                  >
                    <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Progress (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.progress}
                    onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white"
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={form.milestone}
                  onChange={(e) => setForm({ ...form, milestone: e.target.checked })}
                />
                <span>Mark as key project milestone</span>
              </label>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-700 text-sm text-slate-300">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm">
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
