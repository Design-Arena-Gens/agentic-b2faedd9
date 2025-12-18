import { v4 as uuid } from "uuid";
import type {
  AvailabilityBlock,
  GoalInput,
  PlannerDraft,
  PlannerInput,
  RoutineBlock,
  WeeklyCheckpoint,
  BudgetLine,
  GoalPlan,
} from "./types";

const priorityWeight: Record<GoalInput["priority"], number> = {
  critical: 3,
  supporting: 2,
  optional: 1,
};

const focusAffinity: Record<AvailabilityBlock["focus"], GoalInput["category"][]> =
  {
    deep: ["career", "learning", "health"],
    shallow: ["relationships", "finance", "learning"],
    administrative: ["finance", "other", "relationships"],
  };

function buildGoalPlans(goals: GoalInput[], horizonWeeks: number): GoalPlan[] {
  return goals.map((goal) => {
    const weeklyTargets =
      goal.timeframeWeeks > 0
        ? Number((goal.targetValue / goal.timeframeWeeks).toFixed(2))
        : Number((goal.targetValue / horizonWeeks).toFixed(2));

    return {
      ...goal,
      weeklyTargets,
      leadingIndicators: [
        `Weekly progress >= ${weeklyTargets}`,
        `Input hours >= ${(priorityWeight[goal.priority] * 5).toFixed(0)}h`,
      ],
      laggingIndicators: [
        `${goal.targetMetric} trend aligned with target`,
        `Variance <= ${(goal.targetValue * 0.1).toFixed(1)} ${goal.targetMetric}`,
      ],
    };
  });
}

function assignRoutineBlocks(
  availability: AvailabilityBlock[],
  goals: GoalInput[],
): RoutineBlock[] {
  const sortedGoals = [...goals].sort(
    (a, b) => priorityWeight[b.priority] - priorityWeight[a.priority],
  );

  const goalQueues: GoalInput[][] = sortedGoals.map((goal) => [goal]);

  const allocation: RoutineBlock[] = [];

  availability
    .slice()
    .sort((a, b) => {
      if (a.weekday === b.weekday) {
        return a.startHour - b.startHour;
      }
      return a.weekday - b.weekday;
    })
    .forEach((block, index) => {
      const alignedGoal =
        sortedGoals.find((goal) =>
          focusAffinity[block.focus].includes(goal.category),
        ) ?? sortedGoals[0];

      const goal = goalQueues[index % goalQueues.length]?.[0] ?? alignedGoal;

      allocation.push({
        id: uuid(),
        weekday: block.weekday,
        startHour: block.startHour,
        durationHours: block.hours,
        focus: block.focus,
        objective: `Advance ${goal.summary}`,
        linkedGoalId: goal.id,
      });
    });

  return allocation;
}

function buildBudget(
  goals: GoalInput[],
  constraints: PlannerInput["financialConstraints"],
): BudgetLine[] {
  const constraintBuffer =
    constraints.reduce((sum, item) => sum + item.monthlyLimit, 0) || 1;

  return goals.map((goal) => {
    const maxAmount =
      goal.requiredBudget > 0
        ? Number((goal.requiredBudget * 1.1).toFixed(2))
        : Number((constraintBuffer / goals.length).toFixed(2));

    return {
      id: uuid(),
      label: `${goal.category.toUpperCase()} :: ${goal.summary}`,
      plannedAmount: Number(goal.requiredBudget.toFixed(2)),
      maxAmount,
      linkedGoalId: goal.id,
    };
  });
}

function buildCheckpoints(goals: GoalPlan[]): WeeklyCheckpoint[] {
  return goals.map((goal) => ({
    id: uuid(),
    title: `${goal.summary} checkpoint`,
    cadence: "weekly",
    successMeasure: `>= ${goal.weeklyTargets} ${goal.targetMetric} this week`,
    remediationTrigger: `If progress < ${goal.weeklyTargets * 0.75}`,
    owner: "auditor",
  }));
}

export function generatePlannerDraft(input: PlannerInput): PlannerDraft {
  const goals = buildGoalPlans(input.goals, input.horizonWeeks);
  const routine = assignRoutineBlocks(input.availability, input.goals);
  const budgetLines = buildBudget(input.goals, input.financialConstraints);
  const weeklyCheckpoints = buildCheckpoints(goals);

  const assumptions = [
    "Time allocations remain stable for the next four weeks.",
    "Budget ceilings are enforceable without external overrides.",
    "Goals are mutually compatible and do not create conflicting obligations.",
  ];

  const risks = [
    "Actual availability deviates by more than 20%.",
    "Budget leakage through untracked discretionary spending.",
    "Assumptions on skill ramp-up prove inaccurate.",
  ];

  return {
    goals,
    dailyRoutine: routine,
    weeklyCheckpoints,
    budgetLines,
    assumptions,
    risks,
    createdAt: new Date().toISOString(),
  };
}
