'use client';

import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import type { ExecutionSnapshot, PlannerDraft } from '@/lib/types';

interface ExecutionLoggerProps {
  draft?: PlannerDraft;
  snapshot: ExecutionSnapshot;
  onChange: (snapshot: ExecutionSnapshot) => void;
}

type RoutineStatus = 'completed' | 'partial' | 'skipped';

export function ExecutionLogger({ draft, snapshot, onChange }: ExecutionLoggerProps) {
  const [routineBlockId, setRoutineBlockId] = useState<string>('');
  const [routineStatus, setRoutineStatus] = useState<RoutineStatus>('completed');
  const [routineNotes, setRoutineNotes] = useState('');

  const [expenseBudgetId, setExpenseBudgetId] = useState<string>('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDescription, setExpenseDescription] = useState('');

  const routineOptions = draft?.dailyRoutine ?? [];
  const budgetOptions = draft?.budgetLines ?? [];

  const logRoutine = () => {
    if (!draft || !routineBlockId) {
      return;
    }

    onChange({
      ...snapshot,
      routineExecutions: [
        ...snapshot.routineExecutions,
        {
          id: uuid(),
          routineId: routineBlockId,
          status: routineStatus,
          notes: routineNotes || undefined,
        },
      ],
    });

    setRoutineBlockId('');
    setRoutineStatus('completed');
    setRoutineNotes('');
  };

  const logExpense = () => {
    if (!draft || !expenseBudgetId || Number(expenseAmount) <= 0) {
      return;
    }

    onChange({
      ...snapshot,
      expenses: [
        ...snapshot.expenses,
        {
          id: uuid(),
          budgetLineId: expenseBudgetId,
          amount: Number(expenseAmount),
          description: expenseDescription || 'Unspecified expense',
          timestamp: new Date().toISOString(),
        },
      ],
    });

    setExpenseBudgetId('');
    setExpenseAmount('');
    setExpenseDescription('');
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950/40 p-6">
      <header className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Execution Logging</h2>
          <p className="text-sm text-slate-400">
            Capture actual behavior to give the Auditor hard evidence. Entries are immutable once submitted.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-slate-500">Entries</p>
          <p className="text-2xl font-mono font-semibold text-sky-400">
            {snapshot.routineExecutions.length + snapshot.expenses.length}
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-900 bg-slate-950/60 p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Routine Check-in</h3>
          {draft ? (
            <div className="mt-3 space-y-3">
              <select
                value={routineBlockId}
                onChange={(event) => setRoutineBlockId(event.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
              >
                <option value="">Select planned block</option>
                {routineOptions.map((block) => (
                  <option key={block.id} value={block.id}>
                    {`${block.objective} (${block.durationHours}h)`}
                  </option>
                ))}
              </select>

              <div className="flex gap-3">
                <select
                  value={routineStatus}
                  onChange={(event) => setRoutineStatus(event.target.value as RoutineStatus)}
                  className="flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                >
                  <option value="completed">Completed</option>
                  <option value="partial">Partial</option>
                  <option value="skipped">Skipped</option>
                </select>
                <button
                  type="button"
                  onClick={logRoutine}
                  className="rounded bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
                >
                  Log Routine
                </button>
              </div>

              <textarea
                value={routineNotes}
                onChange={(event) => setRoutineNotes(event.target.value)}
                placeholder="Friction, blockers, or adjustments"
                className="h-24 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">Planner draft required before logging routines.</p>
          )}

          <div className="mt-4 space-y-2">
            {snapshot.routineExecutions.map((entry) => {
              const block = routineOptions.find((item) => item.id === entry.routineId);
              const badgeClass =
                entry.status === 'completed'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : entry.status === 'partial'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-rose-500/20 text-rose-300';

              return (
                <div
                  key={entry.id}
                  className="rounded border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{block?.objective ?? 'Unmapped block'}</p>
                    <span className={`rounded px-2 py-0.5 text-xs uppercase tracking-wide ${badgeClass}`}>
                      {entry.status}
                    </span>
                  </div>
                  {entry.notes ? <p className="mt-1 text-xs text-slate-400">{entry.notes}</p> : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-slate-900 bg-slate-950/60 p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Expense Logging</h3>
          {draft ? (
            <div className="mt-3 space-y-3">
              <select
                value={expenseBudgetId}
                onChange={(event) => setExpenseBudgetId(event.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-rose-500 focus:outline-none"
              >
                <option value="">Select budget line</option>
                {budgetOptions.map((line) => {
                  const label = `${line.label} (max $${line.maxAmount.toFixed(2)})`;
                  return (
                    <option key={line.id} value={line.id}>
                      {label}
                    </option>
                  );
                })}
              </select>

              <div className="flex gap-3">
                <input
                  type="number"
                  min={0}
                  value={expenseAmount}
                  onChange={(event) => setExpenseAmount(event.target.value)}
                  className="flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-rose-500 focus:outline-none"
                  placeholder="Amount"
                />
                <button
                  type="button"
                  onClick={logExpense}
                  className="rounded bg-rose-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-rose-400"
                >
                  Log Expense
                </button>
              </div>

              <input
                value={expenseDescription}
                onChange={(event) => setExpenseDescription(event.target.value)}
                placeholder="Description"
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-rose-500 focus:outline-none"
              />
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">Planner draft required before logging expenses.</p>
          )}

          <div className="mt-4 space-y-2">
            {snapshot.expenses.map((expense) => {
              const budget = budgetOptions.find((item) => item.id === expense.budgetLineId);
              return (
                <div
                  key={expense.id}
                  className="rounded border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{budget?.label ?? 'Unmapped spending'}</p>
                    <span className="font-mono text-rose-300">{`$${expense.amount.toFixed(2)}`}</span>
                  </div>
                  <p className="text-xs text-slate-400">{expense.description}</p>
                  <p className="text-xs text-slate-500">{new Date(expense.timestamp).toLocaleString()}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
