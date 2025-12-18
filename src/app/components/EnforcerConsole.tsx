'use client';

import type { AuditReport, EnforcerResponse } from '@/lib/types';

interface EnforcerConsoleProps {
  audit?: AuditReport;
  response?: EnforcerResponse;
  onEnforce: () => void;
}

export function EnforcerConsole({ audit, response, onEnforce }: EnforcerConsoleProps) {
  const ready = Boolean(audit);

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950/40 p-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Enforcer Agent</h2>
          <p className="text-sm text-slate-400">
            Applies pressure and corrective actions. Enforcement only executes on Auditor findings.
          </p>
        </div>
        <button
          type="button"
          onClick={onEnforce}
          disabled={!ready}
          className="rounded bg-rose-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          Issue Directives
        </button>
      </header>

      {response ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Summary</p>
            <p className="mt-2 text-sm text-slate-200">{response.summary}</p>
            <p className="mt-1 text-xs text-slate-500">Generated {new Date(response.generatedAt).toLocaleString()}</p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Active Directives</h3>
            <div className="mt-3 space-y-3">
              {response.directives.length > 0 ? (
                response.directives.map((directive) => (
                  <div key={directive.id} className="rounded border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200">
                    <div className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-500">
                      <span>Status: {directive.status}</span>
                      <span>Follow-up: {directive.followUpWindow}</span>
                    </div>
                    <p className="mt-2 text-slate-200">{directive.directive}</p>
                    <p className="mt-1 text-xs text-rose-300">Consequence: {directive.consequence}</p>
                    <p className="mt-1 text-xs text-slate-500">Trigger: {directive.trigger}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No directives active.</p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Enforcement Ledger</h3>
            <div className="mt-3 space-y-2">
              {response.ledger.map((entry) => (
                <div key={entry.id} className="flex flex-col rounded border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-400">
                  <div className="flex items-center justify-between">
                    <span className="uppercase tracking-wide text-slate-500">{entry.outcome}</span>
                    <span>{new Date(entry.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 text-slate-300">{entry.escalationNotes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-5 text-sm text-slate-500">Run an audit to unlock enforcement cycle.</p>
      )}
    </section>
  );
}
