'use client';

import { useMemo } from 'react';
import { v4 as uuid } from 'uuid';
import type { AvailabilityBlock, FinancialConstraint, GoalCategory, GoalInput, PlannerInput } from '@/lib/types';

const goalCategories: GoalCategory[] = ['career', 'finance', 'health', 'learning', 'relationships', 'other'];

interface PlannerConsoleProps {
  input: PlannerInput;
  onChange: (next: PlannerInput) => void;
  onGenerate: () => void;
}

function updateGoals(goals: GoalInput[], goalId: string, patch: Partial<GoalInput>): GoalInput[] {
  return goals.map((goal) => (goal.id === goalId ? { ...goal, ...patch } : goal));
}

function updateAvailability(
  blocks: AvailabilityBlock[],
  blockId: string,
  patch: Partial<AvailabilityBlock>,
): AvailabilityBlock[] {
  return blocks.map((block) => (block.id === blockId ? { ...block, ...patch } : block));
}

function updateConstraint(
  constraints: FinancialConstraint[],
  index: number,
  patch: Partial<FinancialConstraint>,
): FinancialConstraint[] {
  return constraints.map((constraint, idx) => (idx === index ? { ...constraint, ...patch } : constraint));
}

export function PlannerConsole({ input, onChange, onGenerate }: PlannerConsoleProps) {
  const weeklyAvailability = useMemo(
    () => input.availability.reduce((sum, block) => sum + block.hours, 0),
    [input.availability],
  );

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950/40 p-6 shadow-lg shadow-slate-900/40">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Planner Agent</h2>
          <p className="text-sm text-slate-400">
            Capture intent, resources, and constraints. Planner can only draft strategy.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-slate-500">Weekly available hours</p>
          <p className="text-2xl font-mono font-semibold text-emerald-400">{weeklyAvailability}</p>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-200">Planning Horizon (weeks)</label>
            <input
              type="number"
              min={1}
              value={input.horizonWeeks}
              onChange={(event) =>
                onChange({
                  ...input,
                  horizonWeeks: Number(event.target.value),
                })
              }
              className="mt-2 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200">Goals</h3>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...input,
                    goals: [
                      ...input.goals,
                      {
                        id: uuid(),
                        category: 'career',
                        summary: 'New execution goal',
                        targetMetric: 'output units',
                        targetValue: 10,
                        timeframeWeeks: input.horizonWeeks,
                        requiredBudget: 0,
                        priority: 'supporting',
                      },
                    ],
                  })
                }
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                + Add Goal
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {input.goals.map((goal) => (
                <div key={goal.id} className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      value={goal.summary}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          goals: updateGoals(input.goals, goal.id, { summary: event.target.value }),
                        })
                      }
                      className="flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                    <select
                      value={goal.category}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          goals: updateGoals(input.goals, goal.id, { category: event.target.value as GoalCategory }),
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    >
                      {goalCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <select
                      value={goal.priority}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          goals: updateGoals(input.goals, goal.id, {
                            priority: event.target.value as GoalInput['priority'],
                          }),
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="critical">Critical</option>
                      <option value="supporting">Supporting</option>
                      <option value="optional">Optional</option>
                    </select>
                  </div>

                  <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
                    <label className="flex flex-col gap-1 text-slate-300">
                      Target Value
                      <input
                        type="number"
                        min={0}
                        value={goal.targetValue}
                        onChange={(event) =>
                          onChange({
                            ...input,
                            goals: updateGoals(input.goals, goal.id, {
                              targetValue: Number(event.target.value),
                            }),
                          })
                        }
                        className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-slate-300">
                      Metric
                      <input
                        value={goal.targetMetric}
                        onChange={(event) =>
                          onChange({
                            ...input,
                            goals: updateGoals(input.goals, goal.id, {
                              targetMetric: event.target.value,
                            }),
                          })
                        }
                        className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-slate-300">
                      Timeframe (weeks)
                      <input
                        type="number"
                        min={1}
                        value={goal.timeframeWeeks}
                        onChange={(event) =>
                          onChange({
                            ...input,
                            goals: updateGoals(input.goals, goal.id, {
                              timeframeWeeks: Number(event.target.value),
                            }),
                          })
                        }
                        className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                    <label className="flex flex-col gap-1 text-slate-300">
                      Required Budget
                      <input
                        type="number"
                        min={0}
                        value={goal.requiredBudget}
                        onChange={(event) =>
                          onChange({
                            ...input,
                            goals: updateGoals(input.goals, goal.id, {
                              requiredBudget: Number(event.target.value),
                            }),
                          })
                        }
                        className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...input,
                          goals: input.goals.filter((goalItem) => goalItem.id !== goal.id),
                        })
                      }
                      className="mt-5 self-end text-left text-xs font-semibold text-rose-400 hover:text-rose-300"
                    >
                      Remove goal
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200">Availability Blocks</h3>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...input,
                    availability: [
                      ...input.availability,
                      {
                        id: uuid(),
                        label: 'Focus block',
                        weekday: 1,
                        startHour: 9,
                        hours: 2,
                        focus: 'deep',
                      },
                    ],
                  })
                }
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                + Add Block
              </button>
            </div>

            <div className="space-y-3">
              {input.availability.map((block) => (
                <div key={block.id} className="grid gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-5">
                  <label className="flex flex-col gap-1 text-xs tracking-wide text-slate-300">
                    Weekday
                    <select
                      value={block.weekday}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          availability: updateAvailability(input.availability, block.id, {
                            weekday: Number(event.target.value),
                          }),
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    >
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, index) => (
                        <option key={label} value={index + 1}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-xs tracking-wide text-slate-300">
                    Start hour
                    <input
                      type="number"
                      min={0}
                      max={23}
                      value={block.startHour}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          availability: updateAvailability(input.availability, block.id, {
                            startHour: Number(event.target.value),
                          }),
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-xs tracking-wide text-slate-300">
                    Duration (h)
                    <input
                      type="number"
                      min={1}
                      value={block.hours}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          availability: updateAvailability(input.availability, block.id, {
                            hours: Number(event.target.value),
                          }),
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-xs tracking-wide text-slate-300">
                    Focus
                    <select
                      value={block.focus}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          availability: updateAvailability(input.availability, block.id, {
                            focus: event.target.value as AvailabilityBlock['focus'],
                          }),
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="deep">Deep</option>
                      <option value="shallow">Shallow</option>
                      <option value="administrative">Administrative</option>
                    </select>
                  </label>

                  <div className="flex flex-col justify-between">
                    <input
                      value={block.label}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          availability: updateAvailability(input.availability, block.id, {
                            label: event.target.value,
                          }),
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...input,
                          availability: input.availability.filter((item) => item.id !== block.id),
                        })
                      }
                      className="text-left text-xs font-semibold text-rose-400 hover:text-rose-300"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200">Financial Priorities</h3>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...input,
                    financialConstraints: [
                      ...input.financialConstraints,
                      {
                        title: 'New constraint',
                        monthlyLimit: 500,
                        notes: '',
                      },
                    ],
                  })
                }
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                + Add Constraint
              </button>
            </div>

            <div className="space-y-3">
              {input.financialConstraints.map((constraint, index) => (
                <div key={index} className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                  <div className="grid gap-3 md:grid-cols-3">
                    <input
                      value={constraint.title}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          financialConstraints: updateConstraint(input.financialConstraints, index, {
                            title: event.target.value,
                          }),
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />

                    <input
                      type="number"
                      min={0}
                      value={constraint.monthlyLimit}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          financialConstraints: updateConstraint(input.financialConstraints, index, {
                            monthlyLimit: Number(event.target.value),
                          }),
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />

                    <input
                      value={constraint.notes ?? ''}
                      onChange={(event) =>
                        onChange({
                          ...input,
                          financialConstraints: updateConstraint(input.financialConstraints, index, {
                            notes: event.target.value,
                          }),
                        })
                      }
                      placeholder="Notes"
                      className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...input,
                        financialConstraints: input.financialConstraints.filter((_, idx) => idx !== index),
                      })
                    }
                    className="mt-2 text-xs font-semibold text-rose-400 hover:text-rose-300"
                  >
                    Remove constraint
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={onGenerate}
          className="w-full rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
        >
          Generate Planner Draft
        </button>
      </div>
    </section>
  );
}
