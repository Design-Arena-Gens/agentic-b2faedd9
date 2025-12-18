'use client';

import type { PlannerDraft } from '@/lib/types';

interface PlannerDraftViewProps {
  draft?: PlannerDraft;
}

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function PlannerDraftView({ draft }: PlannerDraftViewProps) {
  if (!draft) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-950/30 p-6 text-slate-400">
        Planner has not produced a draft yet.
      </section>
    );
  }

  return (
    <section className="space-y-6 rounded-xl border border-slate-800 bg-slate-950/60 p-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Planner Draft Output</h2>
          <p className="text-sm text-slate-400">
            Generated {new Date(draft.createdAt).toLocaleString()} — pending audit and enforcement.
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-950/80">
          <div className="border-b border-slate-800 px-4 py-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Measurable Goals</h3>
          </div>
          <div className="divide-y divide-slate-800">
            {draft.goals.map((goal) => (
              <div key={goal.id} className="px-4 py-3 text-sm text-slate-200">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{goal.summary}</p>
                  <span className="rounded bg-slate-800 px-2 py-1 text-xs uppercase tracking-wide text-emerald-300">{goal.priority}</span>
                </div>
                <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">
                  {goal.category} — Target: {goal.targetValue} {goal.targetMetric} in {goal.timeframeWeeks} weeks
                </p>
                <div className="mt-2 grid gap-2 text-xs md:grid-cols-2">
                  <div>
                    <p className="font-semibold text-slate-300">Leading Indicators</p>
                    <ul className="mt-1 space-y-1">
                      {goal.leadingIndicators.map((indicator, index) => (
                        <li key={index} className="flex gap-2 text-slate-400">
                          <span className="text-emerald-400">•</span>
                          <span>{indicator}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-300">Lagging Indicators</p>
                    <ul className="mt-1 space-y-1">
                      {goal.laggingIndicators.map((indicator, index) => (
                        <li key={index} className="flex gap-2 text-slate-400">
                          <span className="text-sky-400">•</span>
                          <span>{indicator}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Weekly Target: <span className="font-semibold text-emerald-300">{goal.weeklyTargets}</span>{' '}
                  {goal.targetMetric}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/80">
          <div className="border-b border-slate-800 px-4 py-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Budget Alignment</h3>
          </div>
          <div className="divide-y divide-slate-800">
            {draft.budgetLines.map((line) => (
              <div key={line.id} className="px-4 py-3 text-sm text-slate-200">
                <p className="font-semibold">{line.label}</p>
                <p className="mt-1 text-xs text-slate-400">
                  Planned:{' '}
                  <span className="font-mono text-emerald-300">{`$${line.plannedAmount.toFixed(2)}`}</span> — Max:{' '}
                  <span className="font-mono text-rose-300">{`$${line.maxAmount.toFixed(2)}`}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-slate-950/80">
        <div className="border-b border-slate-800 px-4 py-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Daily Routine Blueprint</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-800 text-sm text-slate-200">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3 text-left">Day</th>
                <th className="px-4 py-3 text-left">Start</th>
                <th className="px-4 py-3 text-left">Duration</th>
                <th className="px-4 py-3 text-left">Focus</th>
                <th className="px-4 py-3 text-left">Objective</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {draft.dailyRoutine.map((block) => (
                <tr key={block.id}>
                  <td className="px-4 py-3">{weekdays[block.weekday - 1]}</td>
                  <td className="px-4 py-3">{block.startHour}:00</td>
                  <td className="px-4 py-3">{block.durationHours}h</td>
                  <td className="px-4 py-3 capitalize">{block.focus}</td>
                  <td className="px-4 py-3">{block.objective}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Assumptions</h3>
          <ul className="mt-2 space-y-2 text-sm text-slate-300">
            {draft.assumptions.map((assumption, index) => (
              <li key={index} className="flex gap-2">
                <span className="text-emerald-400">▹</span>
                <span>{assumption}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Risks</h3>
          <ul className="mt-2 space-y-2 text-sm text-slate-300">
            {draft.risks.map((risk, index) => (
              <li key={index} className="flex gap-2">
                <span className="text-rose-400">▹</span>
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-slate-950/80">
        <div className="border-b border-slate-800 px-4 py-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Checkpoints</h3>
        </div>
        <div className="divide-y divide-slate-800">
          {draft.weeklyCheckpoints.map((checkpoint) => (
            <div key={checkpoint.id} className="px-4 py-3 text-sm text-slate-200">
              <p className="font-semibold">{checkpoint.title}</p>
              <p className="text-xs text-slate-400">Cadence: {checkpoint.cadence} — Owner: {checkpoint.owner}</p>
              <p className="mt-2 text-xs text-emerald-300">Success: {checkpoint.successMeasure}</p>
              <p className="mt-1 text-xs text-rose-300">Trigger: {checkpoint.remediationTrigger}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
