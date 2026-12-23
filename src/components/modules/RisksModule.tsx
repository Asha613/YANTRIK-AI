import React, { useMemo } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ModuleHeader, SeverityIndicator } from '../ui/MotionPrimitives';
import { formatCompactINR } from '../../lib/calculations';
import { SeverityLevel } from '../../types/yantrik';

interface RiskItem {
  id: string;
  category: string;
  title: string;
  severity: SeverityLevel;
  explanation: string;
  ruleTrigger: string;
  suggestedAction: string;
}

export const RisksModule: React.FC = () => {
  const { projects, tasks, safetyInspections, crackInspections, siteLogs } = useWorkspace();

  const risks = useMemo<RiskItem[]>(() => {
    const items: RiskItem[] = [];

    projects.forEach((p) => {
      if (p.estimatedCost > 0) {
        const spendRatio = p.actualCost / p.estimatedCost;
        const progressRatio = Math.max(0.05, p.progress / 100);
        if (spendRatio > 1) {
          items.push({
            id: `over-${p.id}`,
            category: 'Budget Overrun',
            title: `${p.name} exceeded estimated cost`,
            severity: 'Critical',
            explanation: `Actual spend (${formatCompactINR(p.actualCost)}) is above the budget (${formatCompactINR(p.estimatedCost)}).`,
            ruleTrigger: 'Rule: Actual Cost > Estimated Cost',
            suggestedAction: 'Audit recent vendor bills, freeze optional finish upgrades, and update revised BOQ.',
          });
        } else if (spendRatio > progressRatio + 0.12 && p.status === 'Active') {
          items.push({
            id: `burn-${p.id}`,
            category: 'Budget Burn Rate',
            title: `${p.name} spending faster than progress`,
            severity: 'High',
            explanation: `${Math.round(spendRatio * 100)}% of budget spent while physical completion is ${p.progress}%.`,
            ruleTrigger: 'Rule: Spend % > Progress % + 12%',
            suggestedAction: 'Reconcile upfront material advances against site stock and review wastage.',
          });
        }
      }
    });

    const delayedTasks = tasks.filter((t) => t.status === 'Delayed');
    if (delayedTasks.length > 0) {
      items.push({
        id: 'risk-delayed',
        category: 'Schedule Delay',
        title: `${delayedTasks.length} delayed task(s) detected`,
        severity: delayedTasks.some((t) => t.priority === 'Critical') ? 'Critical' : 'High',
        explanation: `Delayed items include: ${delayedTasks.slice(0, 3).map((t) => t.title).join(', ')}.`,
        ruleTrigger: 'Rule: Task status == Delayed',
        suggestedAction: 'Review task dependencies, reallocate crew shifts, or stagger downstream activities.',
      });
    }

    const openSafety = safetyInspections.flatMap((s) => s.findings.filter((f) => f.reviewStatus === 'Open'));
    if (openSafety.length > 0) {
      items.push({
        id: 'risk-safety',
        category: 'Safety Follow-Up',
        title: `${openSafety.length} unresolved safety finding(s)`,
        severity: openSafety.some((f) => f.severity === 'Critical' || f.severity === 'High') ? 'High' : 'Medium',
        explanation: 'Logged visual safety observations are still marked Open and await supervisor closure.',
        ruleTrigger: 'Rule: Safety finding reviewStatus == Open',
        suggestedAction: 'Verify corrective actions during the morning toolbox talk and update finding status.',
      });
    }

    const seriousCracks = crackInspections.filter((c) => c.visualSeverity === 'High' || c.visualSeverity === 'Critical');
    if (seriousCracks.length > 0) {
      items.push({
        id: 'risk-crack',
        category: 'Structural Screening',
        title: `${seriousCracks.length} high/critical crack observation(s)`,
        severity: 'High',
        explanation: `Flagged elements include: ${seriousCracks.map((c) => c.elementType).join(', ')}.`,
        ruleTrigger: 'Rule: Crack visualSeverity in [High, Critical]',
        suggestedAction: 'Engage a licensed structural engineer for physical inspection before applying new loads.',
      });
    }

    const delayLogs = siteLogs.filter((l) => l.delays && !l.delays.toLowerCase().includes('no delay'));
    if (delayLogs.length > 0) {
      items.push({
        id: 'risk-materials',
        category: 'Logistics / Site Delays',
        title: `${delayLogs.length} site diary log(s) reported delays`,
        severity: 'Medium',
        explanation: `Latest reported delay: "${delayLogs[0].delays}".`,
        ruleTrigger: 'Rule: Site diary delay field non-empty',
        suggestedAction: 'Build a small delivery buffer for ready-mix concrete, steel, and cement orders.',
      });
    }

    return items;
  }, [projects, tasks, safetyInspections, crackInspections, siteLogs]);

  return (
    <div>
      <ModuleHeader
        title="Predictive Project Intelligence"
        description="Transparent rule-based risk detection evaluating your actual stored projects, schedules, budgets, site diaries, and inspection findings."
      />

      <div className="mb-6 rounded-xl border border-cyan-500/25 bg-[#09162B] p-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
        Methodology note: Every warning below is generated from explicit, auditable mathematical rules over your real workspace records (never disguised as a black-box trained machine learning model).
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {(['Critical', 'High', 'Medium', 'Low'] as SeverityLevel[]).map((sev) => (
          <div key={sev} className="glow-surface rounded-xl p-4">
            <SeverityIndicator severity={sev} />
            <p className="font-display text-3xl font-bold text-white tabular-nums mt-2">
              {risks.filter((r) => r.severity === sev).length}
            </p>
            <p className="text-xs text-slate-400">Active rule alert(s)</p>
          </div>
        ))}
      </div>

      {risks.length === 0 ? (
        <div className="glow-surface rounded-xl p-10 text-center text-sm text-lime-300">
          No budget, schedule, safety, or inspection rules are currently triggered.
        </div>
      ) : (
        <div className="space-y-4">
          {risks.map((risk) => (
            <div key={risk.id} className="glow-surface rounded-xl p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-cyan-300">{risk.category} · {risk.ruleTrigger}</p>
                  <h2 className="font-display text-lg font-semibold text-white mt-0.5">{risk.title}</h2>
                </div>
                <SeverityIndicator severity={risk.severity} />
              </div>
              <p className="text-sm text-slate-300">{risk.explanation}</p>
              <p className="text-xs text-lime-300/90 pt-1">
                Suggested action: <span className="text-slate-200">{risk.suggestedAction}</span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
