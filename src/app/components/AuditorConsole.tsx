'use client';

import type { AuditReport, ExecutionSnapshot, PlannerDraft } from '@/lib/types';

interface AuditorConsoleProps {
  draft?: PlannerDraft;
  snapshot: ExecutionSnapshot;
  report?: AuditReport;
  onAudit: () => void;
}

export function AuditorConsole({ draft, snapshot, report, onAudit }: AuditorConsoleProps) {
  const ready = Boolean(draft && (snapshot.expenses.length > 0 || snapshot.routineExecutions.length > 0));

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950/40 p-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Auditor Agent</h2>
          <p className="text-sm text-slate-400">Reads planner intent and actual execution to detect variance.</p>
        </div>
        <button
          type="button"
          onClick={onAudit}
          disabled={!ready}
          className="rounded bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          Run Audit
        </button>
      </header>

      {report ? (
        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-slate-500">Compliance Score</p>
              <p className="mt-2 text-3xl font-bold text-white">{report.complianceScore}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-slate-500">Time Variance</p>
              <p className="mt-2 text-3xl font-bold text-rose-300">{report.timeVarianceHours}h</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-slate-500">Budget Variance</p>
              <p className="mt-2 text-3xl font-bold text-rose-300">{`$${report.budgetVariance.toFixed(2)}`}</p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Flags</h3>
            <div className="mt-3 space-y-3">
              {report.flags.map((flag) => (
                <div key={flag.id} className="rounded border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded px-2 py-0.5 text-xs uppercase tracking-wide ${
                        flag.severity === 'critical'
                          ? 'bg-rose-500/20 text-rose-300'
                          : flag.severity === 'major'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-sky-500/20 text-sky-300'
                      }`}
                    >
                      {flag.severity}
                    </span>
                    {flag.linkedGoalId ? (
                      <span className="text-xs text-slate-500">Goal Ref: {flag.linkedGoalId.slice(0, 8)}</span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-slate-200">{flag.description}</p>
                  <p className="mt-1 text-xs text-slate-400">{flag.requiredAction}</p>
                </div>
              ))}
              {report.flags.length === 0 ? <p className="text-sm text-emerald-300">No deviations detected.</p> : null}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Prescriptions</h3>
            <ul className="mt-2 space-y-2 text-sm text-slate-200">
              {report.recommendedAdjustments.map((item, index) => (
                <li key={index} className="flex gap-2">
                  <span className="text-amber-400">▹</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <p className="mt-5 text-sm text-slate-500">
          Awaiting planner draft and execution evidence. Auditor will not act on hypotheticals.
        </p>
      )}
    </section>
  );
}
