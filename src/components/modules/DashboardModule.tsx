import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Sparkles, Loader2, Calendar } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { AnimatedCounter, ModuleHeader, SeverityIndicator } from '../ui/MotionPrimitives';
import { formatCompactINR } from '../../lib/calculations';
import { MATERIAL_CONSUMPTION_DEMO, MONTHLY_EXPENDITURE_DEMO } from '../../data/demoData';
import { ModuleId } from '../../types/yantrik';

export const DashboardModule: React.FC<{ onNavigate: (m: ModuleId) => void }> = ({ onNavigate }) => {
  const {
    projects,
    tasks,
    safetyInspections,
    crackInspections,
    siteLogs,
    geminiConfigured,
    pushToast,
  } = useWorkspace();

  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const metrics = useMemo(() => {
    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === 'Active').length;
    const completedProjects = projects.filter((p) => p.status === 'Completed').length;
    const avgProgress = totalProjects
      ? Math.round(projects.reduce((s, p) => s + p.progress, 0) / totalProjects)
      : 0;
    const totalEstimated = projects.reduce((s, p) => s + p.estimatedCost, 0);
    const totalActual = projects.reduce((s, p) => s + p.actualCost, 0);
    const remainingBudget = totalEstimated - totalActual;
    const pendingTasks = tasks.filter((t) => t.status !== 'Completed').length;
    const safetyFindings = safetyInspections.reduce((s, i) => s + i.findings.length, 0);
    const structuralAlerts = crackInspections.filter(
      (c) => c.visualSeverity === 'High' || c.visualSeverity === 'Critical'
    ).length;
    const scheduleRisks = tasks.filter((t) => t.status === 'Delayed').length;

    return {
      totalProjects,
      activeProjects,
      completedProjects,
      avgProgress,
      totalEstimated,
      totalActual,
      remainingBudget,
      pendingTasks,
      safetyFindings,
      structuralAlerts,
      scheduleRisks,
    };
  }, [projects, tasks, safetyInspections, crackInspections]);

  const progressChartData = projects.map((p) => ({
    name: p.name.length > 18 ? `${p.name.slice(0, 17)}…` : p.name,
    progress: p.progress,
  }));

  const budgetChartData = projects.map((p) => ({
    name: p.name.length > 16 ? `${p.name.slice(0, 15)}…` : p.name,
    Estimated: Math.round(p.estimatedCost / 100000),
    Actual: Math.round(p.actualCost / 100000),
  }));

  const safetyBreakdown = useMemo(() => {
    const counts = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    safetyInspections.forEach((insp) => {
      insp.findings.forEach((f) => {
        counts[f.severity] = (counts[f.severity] || 0) + 1;
      });
    });
    return [
      { name: 'Low', value: counts.Low, color: '#A3E635' },
      { name: 'Medium', value: counts.Medium, color: '#FCD34D' },
      { name: 'High', value: counts.High, color: '#FB923C' },
      { name: 'Critical', value: counts.Critical, color: '#FB7185' },
    ].filter((x) => x.value > 0);
  }, [safetyInspections]);

  const taskStatusData = useMemo(() => {
    const map = { 'Completed': 0, 'In Progress': 0, 'Delayed': 0, 'Not Started': 0 };
    tasks.forEach((t) => {
      map[t.status] = (map[t.status] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [tasks]);

  const hasDemoRecords = projects.some((p) => p.isDemo);

  const handleGenerateSummary = async () => {
    setGenerating(true);
    try {
      const portfolioSummary = [
        `Projects: ${metrics.totalProjects} total (${metrics.activeProjects} active, ${metrics.completedProjects} completed).`,
        `Average progress: ${metrics.avgProgress}%.`,
        `Estimated budget: ${formatCompactINR(metrics.totalEstimated)}, Actual spent: ${formatCompactINR(metrics.totalActual)}, Remaining: ${formatCompactINR(metrics.remainingBudget)}.`,
        `Pending tasks: ${metrics.pendingTasks}, Delayed tasks: ${metrics.scheduleRisks}.`,
        `Safety findings logged: ${metrics.safetyFindings}, High/Critical crack observations: ${metrics.structuralAlerts}.`,
        hasDemoRecords ? 'Note: Workspace includes records marked DEMO DATA.' : '',
      ].join(' ');

      const res = await fetch('/api/ai/dashboard-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ portfolioSummary }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast('AI Summary Unavailable', data.error || 'Could not generate AI summary.', 'warning');
        return;
      }
      setAiSummary(data.summary);
      pushToast('Summary Ready', 'Gemini generated your executive portfolio brief.', 'success');
    } catch {
      pushToast('Network Error', 'Failed to reach AI summary service.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const upcomingDeadlines = tasks
    .filter((t) => t.status !== 'Completed')
    .slice()
    .sort((a, b) => a.endDate.localeCompare(b.endDate))
    .slice(0, 5);

  const recentActivity = [
    ...siteLogs.slice(0, 2).map((l) => ({
      title: `Site Diary logged (${l.date})`,
      detail: l.completedWork.slice(0, 90),
      time: l.date,
    })),
    ...safetyInspections.slice(0, 2).map((s) => ({
      title: `Safety Review: ${s.title}`,
      detail: `${s.findings.length} observations · ${s.sourceMode === 'demo' ? 'DEMO' : 'Gemini AI'}`,
      time: (s.createdAt || '').slice(0, 10),
    })),
    ...crackInspections.slice(0, 1).map((c) => ({
      title: `Crack Screening: ${c.title}`,
      detail: `${c.crackPattern} · ${c.sourceMode === 'demo' ? 'DEMO' : 'Gemini AI'}`,
      time: (c.createdAt || '').slice(0, 10),
    })),
  ].slice(0, 5);

  return (
    <div>
      <ModuleHeader
        title="Executive Dashboard"
        description="Live portfolio overview combining project budgets, construction progress, tasks, safety reviews, and structural alerts."
        demoNote={hasDemoRecords}
        actions={
          <>
            <button
              type="button"
              onClick={handleGenerateSummary}
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 text-sm font-medium transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{generating ? 'Summarizing…' : 'Generate AI Summary'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
            >
              Manage Projects
            </button>
          </>
        }
      />

      {/* AI Summary Panel */}
      {(aiSummary || !geminiConfigured) && (
        <div className="mb-6 rounded-xl border border-cyan-500/25 bg-[#09162B] p-5">
          <div className="flex items-center justify-between gap-3 mb-2">
            <h2 className="text-sm font-semibold text-cyan-200">
              {aiSummary ? 'Gemini Executive Summary' : 'Portfolio Snapshot'}
            </h2>
            <span className="text-xs text-slate-400">
              {aiSummary ? 'Generated from current workspace records' : 'Click Generate AI Summary when Gemini is configured'}
            </span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">
            {aiSummary ||
              `Across ${metrics.totalProjects} projects (${metrics.activeProjects} active, ${metrics.completedProjects} completed), average construction progress stands at ${metrics.avgProgress}%. Total expenditure is ${formatCompactINR(metrics.totalActual)} against an estimated budget of ${formatCompactINR(metrics.totalEstimated)}, with ${metrics.scheduleRisks} delayed task(s), ${metrics.safetyFindings} safety finding(s), and ${metrics.structuralAlerts} high/critical structural screening alert(s).`}
          </p>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Projects', value: metrics.totalProjects, sub: `${metrics.activeProjects} Active · ${metrics.completedProjects} Completed`, accent: 'text-white' },
          { label: 'Construction Progress', value: metrics.avgProgress, formatter: (v: number) => `${Math.round(v)}%`, sub: 'Weighted average across projects', accent: 'text-cyan-300' },
          { label: 'Total Estimated Cost', value: metrics.totalEstimated, formatter: formatCompactINR, sub: `Actual: ${formatCompactINR(metrics.totalActual)}`, accent: 'text-white' },
          { label: 'Remaining Budget', value: metrics.remainingBudget, formatter: formatCompactINR, sub: metrics.remainingBudget >= 0 ? 'Within overall estimate' : 'Over overall estimate', accent: metrics.remainingBudget >= 0 ? 'text-lime-400' : 'text-rose-400' },
        ].map((kpi) => (
          <div key={kpi.label} className="glow-surface rounded-xl p-5">
            <p className="text-xs text-slate-400">{kpi.label}</p>
            <p className={`font-display text-2xl md:text-3xl font-bold mt-1.5 ${kpi.accent}`}>
              <AnimatedCounter value={kpi.value} formatter={kpi.formatter} />
            </p>
            <p className="text-xs text-slate-400 mt-1.5">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Secondary Alert Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Actual Expenditure', value: formatCompactINR(metrics.totalActual), action: 'estimation' as ModuleId },
          { label: 'Pending Tasks', value: String(metrics.pendingTasks), action: 'planner' as ModuleId },
          { label: 'Safety Findings', value: String(metrics.safetyFindings), action: 'safety' as ModuleId },
          { label: 'Structural Alerts · Schedule Risks', value: `${metrics.structuralAlerts} · ${metrics.scheduleRisks}`, action: 'risks' as ModuleId },
        ].map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => onNavigate(stat.action)}
            className="text-left rounded-xl border border-slate-800/80 bg-[#081222] hover:border-cyan-500/40 p-4 transition-colors"
          >
            <p className="text-xs text-slate-400">{stat.label}</p>
            <p className="font-mono text-xl font-semibold text-white tabular-nums mt-1">{stat.value}</p>
          </button>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="glow-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-white">Project Progress (%)</h2>
            <span className="text-xs text-slate-400">Stored project records</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={12} />
                <YAxis type="category" dataKey="name" width={125} stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0A1529', borderColor: '#334155', color: '#f8fafc', fontSize: 12 }} />
                <Bar dataKey="progress" fill="#22D3EE" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glow-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-white">Budget vs. Actual Cost (₹ Lakhs)</h2>
            <span className="text-xs text-slate-400">Stored project records</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0A1529', borderColor: '#334155', color: '#f8fafc', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Estimated" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Actual" fill="#A3E635" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glow-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-white">Monthly Expenditure Trend</h2>
            <span className="text-xs text-cyan-300/80">DEMO DATA (₹)</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_EXPENDITURE_DEMO}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis tickFormatter={(v) => `${Math.round(v / 100000)}L`} stroke="#64748b" fontSize={11} />
                <Tooltip
                  formatter={(v) => formatCompactINR(Number(v))}
                  contentStyle={{ backgroundColor: '#0A1529', borderColor: '#334155', color: '#f8fafc', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="planned" name="Planned" stroke="#94A3B8" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="actual" name="Actual" stroke="#22D3EE" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="glow-surface rounded-xl p-5">
            <h2 className="font-display text-base font-semibold text-white mb-1">Safety Observations</h2>
            <p className="text-xs text-slate-400 mb-3">By severity rating</p>
            <div className="h-52">
              {safetyBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={safetyBreakdown} dataKey="value" nameKey="name" innerRadius={42} outerRadius={70} paddingAngle={3}>
                      {safetyBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0A1529', borderColor: '#334155', color: '#f8fafc', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">No safety records yet</div>
              )}
            </div>
          </div>

          <div className="glow-surface rounded-xl p-5">
            <h2 className="font-display text-base font-semibold text-white mb-1">Task Completion</h2>
            <p className="text-xs text-slate-400 mb-3">Current schedule status</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={taskStatusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                  <YAxis allowDecimals={false} stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#0A1529', borderColor: '#334155', color: '#f8fafc', fontSize: 12 }} />
                  <Bar dataKey="count" fill="#A3E635" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Material Consumption Demo Bar + Activity + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 glow-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-white">Material Consumption</h2>
            <span className="text-xs text-cyan-300/80">DEMO DATA</span>
          </div>
          <div className="space-y-4">
            {MATERIAL_CONSUMPTION_DEMO.map((m) => (
              <div key={m.name}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-200">{m.name}</span>
                  <span className="font-mono text-cyan-300 tabular-nums">{m.consumed}% used</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-lime-400 transition-all duration-700"
                    style={{ width: `${m.consumed}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 glow-surface rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-white">Upcoming Deadlines</h2>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="text-xs text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
            >
              <span>Planner</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-slate-800/80">
            {upcomingDeadlines.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No pending deadlines logged.</p>
            ) : (
              upcomingDeadlines.map((t) => (
                <div key={t.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{t.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 shrink-0" />
                      <span className="tabular-nums">{t.endDate}</span>
                      <span>·</span>
                      <span>{t.status}</span>
                    </p>
                  </div>
                  <SeverityIndicator severity={t.priority} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-4 glow-surface rounded-xl p-5">
          <h2 className="font-display text-base font-semibold text-white mb-4">Recent Activity</h2>
          <div className="divide-y divide-slate-800/80">
            {recentActivity.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No recent activity yet.</p>
            ) : (
              recentActivity.map((act, i) => (
                <div key={`${act.title}-${i}`} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white truncate">{act.title}</p>
                    <span className="text-xs font-mono text-slate-500 shrink-0 tabular-nums">{act.time}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{act.detail}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
