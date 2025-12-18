'use client';

import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { PlannerConsole } from './components/PlannerConsole';
import { PlannerDraftView } from './components/PlannerDraftView';
import { ExecutionLogger } from './components/ExecutionLogger';
import { AuditorConsole } from './components/AuditorConsole';
import { EnforcerConsole } from './components/EnforcerConsole';
import { generatePlannerDraft } from '@/lib/planner';
import { generateAuditReport } from '@/lib/auditor';
import { generateEnforcerResponse } from '@/lib/enforcer';
import type {
  AuditReport,
  EnforcerResponse,
  ExecutionSnapshot,
  PlannerDraft,
  PlannerInput,
} from '@/lib/types';

function createInitialPlannerInput(): PlannerInput {
  return {
    horizonWeeks: 6,
    goals: [
      {
        id: uuid(),
        category: 'career',
        summary: 'Close enterprise pipeline deals',
        targetMetric: 'deals',
        targetValue: 6,
        timeframeWeeks: 6,
        requiredBudget: 1800,
        priority: 'critical',
      },
      {
        id: uuid(),
        category: 'health',
        summary: 'Improve strength and conditioning',
        targetMetric: 'training sessions',
        targetValue: 18,
        timeframeWeeks: 6,
        requiredBudget: 450,
        priority: 'supporting',
      },
    ],
    availability: [
      {
        id: uuid(),
        label: 'Morning deep work',
        weekday: 1,
        startHour: 6,
        hours: 3,
        focus: 'deep',
      },
      {
        id: uuid(),
        label: 'Midday outreach block',
        weekday: 2,
        startHour: 12,
        hours: 2,
        focus: 'administrative',
      },
      {
        id: uuid(),
        label: 'Evening training',
        weekday: 3,
        startHour: 18,
        hours: 2,
        focus: 'deep',
      },
      {
        id: uuid(),
        label: 'Friday review',
        weekday: 5,
        startHour: 15,
        hours: 2,
        focus: 'shallow',
      },
    ],
    financialConstraints: [
      {
        title: 'Operating budget',
        monthlyLimit: 2500,
        notes: 'Tools, contractors, and outreach spend',
      },
      {
        title: 'Health services',
        monthlyLimit: 600,
        notes: 'Training, coaching, nutrition',
      },
    ],
  };
}

const initialExecutionSnapshot: ExecutionSnapshot = {
  routineExecutions: [],
  expenses: [],
};

export default function Home() {
  const [plannerInput, setPlannerInput] = useState<PlannerInput>(() => createInitialPlannerInput());
  const [plannerDraft, setPlannerDraft] = useState<PlannerDraft>();
  const [executionSnapshot, setExecutionSnapshot] =
    useState<ExecutionSnapshot>(initialExecutionSnapshot);
  const [auditReport, setAuditReport] = useState<AuditReport>();
  const [enforcerResponse, setEnforcerResponse] = useState<EnforcerResponse>();

  const handleGenerateDraft = () => {
    const draft = generatePlannerDraft(plannerInput);
    setPlannerDraft(draft);
    setExecutionSnapshot({
      routineExecutions: [],
      expenses: [],
    });
    setAuditReport(undefined);
    setEnforcerResponse(undefined);
  };

  const handleAudit = () => {
    if (!plannerDraft) {
      return;
    }
    const report = generateAuditReport(plannerDraft, executionSnapshot);
    setAuditReport(report);
  };

  const handleEnforce = () => {
    if (!auditReport) {
      return;
    }
    const response = generateEnforcerResponse(auditReport, enforcerResponse);
    setEnforcerResponse(response);
  };

  return (
    <main className="min-h-screen bg-slate-950 pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-10">
        <header className="mb-10 space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.4em] text-emerald-400">
            Multi-agent enforcement system
          </p>
          <h1 className="text-4xl font-semibold text-white md:text-5xl">Operational Accountability Deck</h1>
          <p className="max-w-3xl text-base text-slate-400">
            Three autonomous agents cooperate to convert intent into enforced execution. Planner drafts strategy,
            Auditor interrogates the data, Enforcer issues binding directives. No pep talks — only measurable results.
          </p>
        </header>

        <div className="grid gap-8">
          <PlannerConsole input={plannerInput} onChange={setPlannerInput} onGenerate={handleGenerateDraft} />

          <PlannerDraftView draft={plannerDraft} />

          <ExecutionLogger draft={plannerDraft} snapshot={executionSnapshot} onChange={setExecutionSnapshot} />

          <div className="grid gap-8 lg:grid-cols-2">
            <AuditorConsole draft={plannerDraft} snapshot={executionSnapshot} report={auditReport} onAudit={handleAudit} />
            <EnforcerConsole audit={auditReport} response={enforcerResponse} onEnforce={handleEnforce} />
          </div>
        </div>
      </div>
    </main>
  );
}
