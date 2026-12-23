import React from 'react';
import { Download } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader } from '../ui/MotionPrimitives';
import { exportTableToExcel, exportTableToPDF } from '../../lib/exporters';
import { formatCompactINR, formatINR } from '../../lib/calculations';

export const ReportsModule: React.FC = () => {
  const {
    projects,
    tasks,
    safetyInspections,
    crackInspections,
    estimates,
    siteLogs,
    reports,
    addReportRecord,
    pushToast,
  } = useWorkspace();

  const runReport = async (
    reportType: string,
    title: string,
    format: 'PDF' | 'Excel',
    summary: string,
    columns: string[],
    rows: (string | number)[][],
    excelRows: Record<string, string | number | boolean>[]
  ) => {
    const safeName = `YANTRIK_${reportType.replace(/[^a-zA-Z0-9]/g, '_')}`;
    if (format === 'PDF') {
      exportTableToPDF(safeName, reportType, 'YANTRIK AI Portfolio Export', summary, columns, rows);
    } else {
      exportTableToExcel(safeName, reportType, excelRows);
    }
    await addReportRecord({
      projectId: projects[0]?.id || 'general',
      reportType,
      title,
      format,
      summary,
    });
    pushToast('Report Generated', `${title} (${format}) downloaded.`, 'success');
  };

  const reportCards = [
    {
      type: 'Project Summary',
      desc: 'Overview of all projects, completion status, built-up areas, and budgets.',
      pdf: () =>
        runReport(
          'Project Summary',
          'Executive Project Portfolio Summary',
          'PDF',
          `Covers ${projects.length} project(s) with total estimated cost ${formatCompactINR(projects.reduce((s, p) => s + p.estimatedCost, 0))}.`,
          ['Project', 'Location', 'Status', 'Progress', 'Estimated (₹)', 'Actual (₹)'],
          projects.map((p) => [p.name, p.location, p.status, `${p.progress}%`, p.estimatedCost.toLocaleString('en-IN'), p.actualCost.toLocaleString('en-IN')]),
          []
        ),
      excel: () =>
        runReport(
          'Project Summary',
          'Executive Project Portfolio Spreadsheet',
          'Excel',
          `Exported ${projects.length} project records.`,
          [],
          [],
          projects.map((p) => ({ Name: p.name, Location: p.location, Type: p.projectType, Status: p.status, Progress: p.progress, EstimatedINR: p.estimatedCost, ActualINR: p.actualCost }))
        ),
    },
    {
      type: 'Cost Report',
      desc: 'Budget versus actual expenditure variance across projects.',
      pdf: () =>
        runReport(
          'Cost Report',
          'Budget vs. Actual Cost Variance Report',
          'PDF',
          'Highlights remaining budget and cost variance in INR.',
          ['Project', 'Estimated', 'Actual', 'Remaining', 'Variance %'],
          projects.map((p) => {
            const rem = p.estimatedCost - p.actualCost;
            const pct = p.estimatedCost > 0 ? Math.round((p.actualCost / p.estimatedCost) * 100) : 0;
            return [p.name, formatINR(p.estimatedCost), formatINR(p.actualCost), formatINR(rem), `${pct}%`];
          }),
          []
        ),
      excel: () =>
        runReport(
          'Cost Report',
          'Cost Variance Spreadsheet',
          'Excel',
          'Budget vs actual cost per project.',
          [],
          [],
          projects.map((p) => ({ Project: p.name, EstimatedINR: p.estimatedCost, ActualINR: p.actualCost, RemainingINR: p.estimatedCost - p.actualCost }))
        ),
    },
    {
      type: 'BOQ Report',
      desc: 'Export your most recent saved material and cost BOQ estimate.',
      pdf: () => {
        const est = estimates[0];
        if (!est) {
          pushToast('No Saved BOQ', 'Save an estimate in Material & Cost Estimation first.', 'warning');
          return;
        }
        return runReport(
          'BOQ Report',
          est.name,
          'PDF',
          `${est.builtUpArea} sq. ft. · Grand Total ${formatINR(est.grandTotal)}.`,
          ['Material', 'Category', 'Quantity', 'Unit', 'Rate (₹)', 'Total (₹)'],
          est.boqItems.map((b) => [b.material, b.category, b.quantity, b.unit, b.unitRate, b.total.toLocaleString('en-IN')]),
          []
        );
      },
      excel: () => {
        const est = estimates[0];
        if (!est) {
          pushToast('No Saved BOQ', 'Save an estimate in Material & Cost Estimation first.', 'warning');
          return;
        }
        return runReport(
          'BOQ Report',
          est.name,
          'Excel',
          `Exported ${est.boqItems.length} BOQ line items.`,
          [],
          [],
          est.boqItems.map((b) => ({ Material: b.material, Category: b.category, Qty: b.quantity, Unit: b.unit, RateINR: b.unitRate, TotalINR: b.total }))
        );
      },
    },
    {
      type: 'Safety Report',
      desc: 'Summary of logged AI safety inspections and corrective actions.',
      pdf: () =>
        runReport(
          'Safety Report',
          'Consolidated Safety Findings Report',
          'PDF',
          `${safetyInspections.length} inspection(s) recorded.`,
          ['Inspection', 'Finding', 'Severity', 'Status', 'Mode'],
          safetyInspections.flatMap((s) =>
            s.findings.map((f) => [s.title, f.name, f.severity, f.reviewStatus, s.sourceMode.toUpperCase()])
          ),
          []
        ),
      excel: () =>
        runReport(
          'Safety Report',
          'Safety Findings Register',
          'Excel',
          `${safetyInspections.length} inspection(s) exported.`,
          [],
          [],
          safetyInspections.flatMap((s) =>
            s.findings.map((f) => ({ Inspection: s.title, Finding: f.name, Category: f.category, Severity: f.severity, Status: f.reviewStatus, Action: f.correctiveAction, Source: s.sourceMode }))
          )
        ),
    },
    {
      type: 'Structural Inspection',
      desc: 'Consolidated visible concrete crack screening history.',
      pdf: () =>
        runReport(
          'Structural Inspection',
          'Structural Crack Screening Register',
          'PDF',
          'Photographs alone do not prove structural safety; consult a licensed structural engineer for serious cases.',
          ['Inspection', 'Element', 'Pattern', 'Severity', 'Source'],
          crackInspections.map((c) => [c.title, c.elementType, c.crackPattern, c.visualSeverity, c.sourceMode.toUpperCase()]),
          []
        ),
      excel: () =>
        runReport(
          'Structural Inspection',
          'Crack Screening Excel Log',
          'Excel',
          `${crackInspections.length} structural record(s) exported.`,
          [],
          [],
          crackInspections.map((c) => ({ Title: c.title, Element: c.elementType, Pattern: c.crackPattern, Severity: c.visualSeverity, Source: c.sourceMode }))
        ),
    },
    {
      type: 'Progress & Schedule',
      desc: 'Tasks, dates, assignees, completion percentages, and delays.',
      pdf: () =>
        runReport(
          'Progress Report',
          'Construction Schedule & Progress Report',
          'PDF',
          `Tracks ${tasks.length} scheduled tasks (${tasks.filter((t) => t.status === 'Delayed').length} delayed).`,
          ['Task', 'Phase', 'End Date', 'Assignee', 'Progress', 'Status'],
          tasks.map((t) => [t.title, t.phase, t.endDate, t.assignee || 'Unassigned', `${t.progress}%`, t.status]),
          []
        ),
      excel: () =>
        runReport(
          'Progress Report',
          'Schedule Tasks Spreadsheet',
          'Excel',
          `${tasks.length} task(s) exported.`,
          [],
          [],
          tasks.map((t) => ({ Title: t.title, Phase: t.phase, Start: t.startDate, End: t.endDate, Assignee: t.assignee, Progress: t.progress, Priority: t.priority, Status: t.status }))
        ),
    },
    {
      type: 'Daily Site Report',
      desc: 'Digital construction site diary logs with workforce & delays.',
      pdf: () =>
        runReport(
          'Daily Site Report',
          'Daily Site Diary Summary',
          'PDF',
          `${siteLogs.length} daily site diary entry(ies).`,
          ['Date', 'Workers', 'Completed Work', 'Delays'],
          siteLogs.map((l) => [l.date, l.workforce, l.completedWork.slice(0, 90), l.delays || 'None']),
          []
        ),
      excel: () =>
        runReport(
          'Daily Site Report',
          'Site Diary Spreadsheet',
          'Excel',
          `${siteLogs.length} site log(s) exported.`,
          [],
          [],
          siteLogs.map((l) => ({ Date: l.date, Workers: l.workforce, Completed: l.completedWork, Pending: l.pendingWork, Delays: l.delays || '' }))
        ),
    },
    {
      type: 'Risk Report',
      desc: 'Snapshot of rule-triggered budget, schedule, and inspection alerts.',
      pdf: () => {
        const delayed = tasks.filter((t) => t.status === 'Delayed');
        const overBudget = projects.filter((p) => p.actualCost > p.estimatedCost);
        return runReport(
          'Risk Report',
          'Project Risk Alert Summary',
          'PDF',
          `Transparent rule-based check: ${delayed.length} delayed task(s), ${overBudget.length} over-budget project(s).`,
          ['Risk Category', 'Count / Detail'],
          [
            ['Delayed Tasks', delayed.map((d) => d.title).join('; ') || 'None'],
            ['Over-Budget Projects', overBudget.map((p) => p.name).join('; ') || 'None'],
            ['Open Safety Observations', String(safetyInspections.reduce((s, i) => s + i.findings.filter((f) => f.reviewStatus === 'Open').length, 0))],
            ['High/Critical Crack Cases', String(crackInspections.filter((c) => c.visualSeverity === 'High' || c.visualSeverity === 'Critical').length)],
          ],
          []
        );
      },
      excel: () =>
        runReport(
          'Risk Report',
          'Risk Register Export',
          'Excel',
          'Transparent rule-based risk snapshot.',
          [],
          [],
          tasks.filter((t) => t.status === 'Delayed').map((t) => ({ Type: 'Delayed Task', Title: t.title, Priority: t.priority, DueDate: t.endDate }))
        ),
    },
  ];

  return (
    <div>
      <ModuleHeader
        title="Report Center"
        description="Generate and download professional YANTRIK AI branded PDF and Excel reports directly from your current workspace data."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {reportCards.map((card) => (
          <div key={card.type} className="glow-surface rounded-xl p-5 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">{card.type}</h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{card.desc}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={card.pdf}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={card.excel}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:border-cyan-500/50 text-slate-200 font-medium text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Excel</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="glow-surface rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/80">
          <h2 className="font-display text-base font-semibold text-white">Generated Report History ({reports.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400">
                <th className="py-3 px-4 font-medium">Title</th>
                <th className="py-3 px-4 font-medium">Type</th>
                <th className="py-3 px-4 font-medium">Format</th>
                <th className="py-3 px-4 font-medium">Summary</th>
                <th className="py-3 px-4 font-medium text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {reports.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-medium text-white">{r.title}</td>
                  <td className="py-3 px-4 text-xs text-slate-400">{r.reportType}</td>
                  <td className="py-3 px-4 text-xs font-mono text-cyan-300">{r.format}</td>
                  <td className="py-3 px-4 text-xs text-slate-300">{r.summary}</td>
                  <td className="py-3 px-4 text-xs font-mono text-slate-500 text-right tabular-nums">
                    {(r.createdAt || '').slice(0, 10)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
