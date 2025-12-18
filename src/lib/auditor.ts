import { v4 as uuid } from "uuid";
import type {
  AuditFlag,
  AuditReport,
  ExecutionSnapshot,
  PlannerDraft,
} from "./types";

interface AuditOptions {
  observationWindow?: string;
}

function scoreRoutineCompliance(
  draft: PlannerDraft,
  execution: ExecutionSnapshot,
): { score: number; varianceHours: number; flags: AuditFlag[] } {
  const plannedHours = draft.dailyRoutine.reduce(
    (sum, block) => sum + block.durationHours,
    0,
  );

  if (plannedHours === 0) {
    return {
      score: 100,
      varianceHours: 0,
      flags: [],
    };
  }

  const routineMap = new Map(
    draft.dailyRoutine.map((block) => [block.id, block]),
  );

  let actualHours = 0;
  const flags: AuditFlag[] = [];

  execution.routineExecutions.forEach((exec) => {
    const planned = routineMap.get(exec.routineId);
    if (!planned) {
      flags.push({
        id: uuid(),
        severity: "major",
        description: "Untracked execution detected outside approved routine.",
        requiredAction: "Planner must reconcile shadow work with official plan.",
      });
      return;
    }

    if (exec.status === "completed") {
      actualHours += planned.durationHours;
    } else if (exec.status === "partial") {
      actualHours += planned.durationHours * 0.5;
      flags.push({
        id: uuid(),
        severity: "minor",
        description: `Partial completion recorded for ${planned.objective}.`,
        requiredAction: "Enforcer to request precise recovery timeline.",
        linkedGoalId: planned.linkedGoalId,
      });
    } else {
      flags.push({
        id: uuid(),
        severity: "major",
        description: `Routine skipped: ${planned.objective}.`,
        requiredAction: "Enforcer to apply corrective action within 24h.",
        linkedGoalId: planned.linkedGoalId,
      });
    }
  });

  const varianceHours = Number((plannedHours - actualHours).toFixed(2));

  const deficitRatio = Math.max(varianceHours / plannedHours, 0);
  const score = Math.max(100 - deficitRatio * 100, 0);

  return { score, varianceHours, flags };
}

function evaluateBudgetDiscipline(
  draft: PlannerDraft,
  execution: ExecutionSnapshot,
): { variance: number; flags: AuditFlag[] } {
  const plannedById = new Map(draft.budgetLines.map((line) => [line.id, line]));

  let totalPlanned = 0;
  let totalActual = 0;
  const flags: AuditFlag[] = [];

  execution.expenses.forEach((expense) => {
    const budget = plannedById.get(expense.budgetLineId);
    if (!budget) {
      flags.push({
        id: uuid(),
        severity: "critical",
        description: `Unauthorized expense detected: ${expense.description}`,
        requiredAction: "Immediate freeze on discretionary spending channel.",
      });
      totalActual += expense.amount;
      return;
    }

    totalActual += expense.amount;
    totalPlanned += budget.plannedAmount / 4; // assume weekly draw

    if (expense.amount > budget.maxAmount) {
      flags.push({
        id: uuid(),
        severity: "critical",
        description: `Expense ${expense.description} breached max allowance.`,
        requiredAction:
          "Enforcer to claw back overspend and revise spending privileges.",
        linkedGoalId: budget.linkedGoalId,
      });
    }
  });

  const variance = Number((totalActual - totalPlanned).toFixed(2));
  if (variance > 0) {
    flags.push({
      id: uuid(),
      severity: variance > totalPlanned * 0.25 ? "critical" : "major",
      description: `Budget overrun of ${variance}.`,
      requiredAction: "Initiate corrective austerity measures.",
    });
  }

  return { variance, flags };
}

export function generateAuditReport(
  draft: PlannerDraft,
  execution: ExecutionSnapshot,
  options: AuditOptions = {},
): AuditReport {
  const routineResults = scoreRoutineCompliance(draft, execution);
  const budgetResults = evaluateBudgetDiscipline(draft, execution);

  const flags = [...routineResults.flags, ...budgetResults.flags];
  const complianceScore = Math.round(
    Math.max(routineResults.score - flags.length * 2, 0),
  );

  const recommendedAdjustments: string[] = [];

  if (routineResults.varianceHours > 0) {
    recommendedAdjustments.push(
      `Planner to reallocate ${routineResults.varianceHours.toFixed(
        1,
      )}h in next cycle to recovered tasks.`,
    );
  }

  if (budgetResults.variance > 0) {
    recommendedAdjustments.push(
      "Restrict discretionary spending categories until compliance restored.",
    );
  }

  if (flags.length === 0) {
    recommendedAdjustments.push(
      "Maintain enforcement pressure; continue monitoring leading indicators.",
    );
  }

  return {
    id: uuid(),
    complianceScore,
    timeVarianceHours: routineResults.varianceHours,
    budgetVariance: budgetResults.variance,
    observationWindow:
      options.observationWindow ?? "Current execution snapshot",
    flags,
    recommendedAdjustments,
  };
}
