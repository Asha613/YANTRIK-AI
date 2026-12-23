import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { EmptyState, ModuleHeader } from '../ui/MotionPrimitives';
import { ProjectRecord, ProjectStatus, ProjectType } from '../../types/yantrik';
import { formatCompactINR } from '../../lib/calculations';

const EMPTY_FORM = {
  name: '',
  location: '',
  client: '',
  projectType: 'Residential' as ProjectType,
  status: 'Active' as ProjectStatus,
  progress: 0,
  estimatedCost: 5000000,
  actualCost: 0,
  builtUpArea: 2000,
  floors: 2,
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '2027-06-30',
  description: '',
};

export const ProjectsModule: React.FC = () => {
  const { projects, addProject, updateProject, deleteProject, isCloudMode, loadSampleDataToCloud, user } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectRecord | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filterStatus, setFilterStatus] = useState<'All' | ProjectStatus>('All');
  const [search, setSearch] = useState('');

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: ProjectRecord) => {
    setEditing(p);
    setForm({
      name: p.name,
      location: p.location,
      client: p.client || '',
      projectType: p.projectType,
      status: p.status,
      progress: p.progress,
      estimatedCost: p.estimatedCost,
      actualCost: p.actualCost,
      builtUpArea: p.builtUpArea,
      floors: p.floors,
      startDate: p.startDate,
      endDate: p.endDate,
      description: p.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.location.trim()) return;
    if (editing) {
      await updateProject(editing.id, form);
    } else {
      await addProject({ ...form, isDemo: false });
    }
    setModalOpen(false);
  };

  const filtered = projects.filter((p) => {
    const matchStatus = filterStatus === 'All' || p.status === filterStatus;
    const q = search.trim().toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div>
      <ModuleHeader
        title="Construction Projects"
        description="Create, edit, and monitor your construction projects, budgets, floor counts, and completion percentages."
        demoNote={projects.some((p) => p.isDemo)}
        actions={
          <>
            {user && projects.length === 0 && (
              <button
                type="button"
                onClick={loadSampleDataToCloud}
                className="px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 text-sm font-medium transition-colors whitespace-nowrap"
              >
                Load Sample Projects
              </button>
            )}
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          </>
        }
      />

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0A1426] border border-slate-800">
          {(['All', 'Planning', 'Active', 'On Hold', 'Completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterStatus === status ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search project or city..."
          className="px-3.5 py-2 rounded-lg bg-[#0A1426] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 w-full sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No projects match this view"
          description={
            isCloudMode && projects.length === 0
              ? 'Your cloud workspace is empty. Create your first project or load sample projects to demonstrate YANTRIK AI.'
              : 'Adjust your search/filter or add a new construction project.'
          }
          actionLabel="Create First Project"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((p) => {
            const budgetPct = p.estimatedCost > 0 ? Math.min(100, Math.round((p.actualCost / p.estimatedCost) * 100)) : 0;
            const overBudget = p.actualCost > p.estimatedCost;
            return (
              <div key={p.id} className="glow-surface rounded-xl p-6 flex flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{p.projectType}</span>
                      <span aria-hidden="true">·</span>
                      <span className={p.status === 'Completed' ? 'text-lime-400' : p.status === 'Active' ? 'text-cyan-300' : 'text-amber-300'}>
                        {p.status}
                      </span>
                      {p.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-cyan-300/80">DEMO</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-semibold text-white mt-1 truncate">{p.name}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">{p.location}{p.client ? ` · Client: ${p.client}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                      aria-label={`Edit ${p.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProject(p.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {p.description && <p className="mt-3 text-sm text-slate-300/90 leading-relaxed line-clamp-2">{p.description}</p>}

                <div className="mt-5 grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/70 text-xs">
                  <div>
                    <p className="text-slate-400">Built-up Area</p>
                    <p className="font-mono text-sm text-white tabular-nums mt-0.5">{p.builtUpArea.toLocaleString('en-IN')} sq. ft.</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Estimated</p>
                    <p className="font-mono text-sm text-white tabular-nums mt-0.5">{formatCompactINR(p.estimatedCost)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Spent</p>
                    <p className={`font-mono text-sm tabular-nums mt-0.5 ${overBudget ? 'text-rose-400' : 'text-lime-400'}`}>
                      {formatCompactINR(p.actualCost)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Completion</span>
                    <span className="font-mono text-cyan-300 tabular-nums">{p.progress}% · Budget used {budgetPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-lime-400"
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-500 font-mono tabular-nums">
                  {p.startDate} to {p.endDate} · {p.floors} floor(s)
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#091326] border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-semibold text-white">
                {editing ? 'Edit Construction Project' : 'Create Construction Project'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs text-slate-300">Project Name *</span>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Sunrise Residency G+2"
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Location *</span>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g., Vijayawada, AP"
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Client / Owner</span>
                  <input
                    value={form.client}
                    onChange={(e) => setForm({ ...form, client: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Project Type</span>
                  <select
                    value={form.projectType}
                    onChange={(e) => setForm({ ...form, projectType: e.target.value as ProjectType })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  >
                    {['Residential', 'Commercial', 'Industrial', 'Infrastructure', 'Renovation'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Status</span>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  >
                    {['Planning', 'Active', 'On Hold', 'Completed'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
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
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums focus:border-cyan-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Estimated Cost (INR)</span>
                  <input
                    type="number"
                    min={0}
                    value={form.estimatedCost}
                    onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums focus:border-cyan-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Actual Spent (INR)</span>
                  <input
                    type="number"
                    min={0}
                    value={form.actualCost}
                    onChange={(e) => setForm({ ...form, actualCost: Number(e.target.value) })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums focus:border-cyan-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Built-up Area (sq. ft.)</span>
                  <input
                    type="number"
                    min={0}
                    value={form.builtUpArea}
                    onChange={(e) => setForm({ ...form, builtUpArea: Number(e.target.value) })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums focus:border-cyan-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Number of Floors</span>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={form.floors}
                    onChange={(e) => setForm({ ...form, floors: Number(e.target.value) })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white tabular-nums focus:border-cyan-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Start Date</span>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">End Date</span>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs text-slate-300">Brief Description</span>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050B16] border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-sm text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm"
                >
                  {editing ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
