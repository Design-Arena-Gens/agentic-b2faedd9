export type GoalCategory =
  | "health"
  | "career"
  | "finance"
  | "relationships"
  | "learning"
  | "other";

export interface GoalInput {
  id: string;
  category: GoalCategory;
  summary: string;
  targetMetric: string;
  targetValue: number;
  timeframeWeeks: number;
  requiredBudget: number;
  priority: "critical" | "supporting" | "optional";
}

export interface AvailabilityBlock {
  id: string;
  label: string;
  weekday: number;
  hours: number;
  focus: "deep" | "shallow" | "administrative";
  startHour: number;
}

export interface FinancialConstraint {
  title: string;
  monthlyLimit: number;
  notes?: string;
}

export interface PlannerInput {
  horizonWeeks: number;
  goals: GoalInput[];
  availability: AvailabilityBlock[];
  financialConstraints: FinancialConstraint[];
}

export interface GoalPlan extends GoalInput {
  leadingIndicators: string[];
  laggingIndicators: string[];
  weeklyTargets: number;
}

export interface RoutineBlock {
  id: string;
  weekday: number;
  startHour: number;
  durationHours: number;
  focus: "deep" | "shallow" | "administrative";
  objective: string;
  linkedGoalId?: string;
}

export interface WeeklyCheckpoint {
  id: string;
  title: string;
  cadence: "daily" | "weekly";
  successMeasure: string;
  remediationTrigger: string;
  owner: "planner" | "auditor" | "enforcer";
}

export interface BudgetLine {
  id: string;
  label: string;
  plannedAmount: number;
  maxAmount: number;
  linkedGoalId?: string;
}

export interface PlannerDraft {
  goals: GoalPlan[];
  dailyRoutine: RoutineBlock[];
  weeklyCheckpoints: WeeklyCheckpoint[];
  budgetLines: BudgetLine[];
  assumptions: string[];
  risks: string[];
  createdAt: string;
}

export interface RoutineExecution {
  id: string;
  routineId: string;
  status: "completed" | "skipped" | "partial";
  notes?: string;
}

export interface ExpenseEntry {
  id: string;
  budgetLineId: string;
  amount: number;
  description: string;
  timestamp: string;
}

export interface ExecutionSnapshot {
  routineExecutions: RoutineExecution[];
  expenses: ExpenseEntry[];
}

export interface AuditFlag {
  id: string;
  severity: "critical" | "major" | "minor";
  description: string;
  requiredAction: string;
  linkedGoalId?: string;
}

export interface AuditReport {
  id: string;
  complianceScore: number;
  timeVarianceHours: number;
  budgetVariance: number;
  observationWindow: string;
  flags: AuditFlag[];
  recommendedAdjustments: string[];
}

export interface EnforcementDirective {
  id: string;
  trigger: string;
  directive: string;
  consequence: string;
  status: "pending" | "active" | "resolved";
  followUpWindow: string;
}

export interface EnforcementLedgerEntry {
  id: string;
  directiveId: string;
  timestamp: string;
  outcome: "compliant" | "non-compliant";
  escalationNotes?: string;
}

export interface EnforcerResponse {
  id: string;
  generatedAt: string;
  summary: string;
  directives: EnforcementDirective[];
  ledger: EnforcementLedgerEntry[];
}

export interface SystemState {
  plannerInput: PlannerInput;
  plannerDraft?: PlannerDraft;
  auditReport?: AuditReport;
  enforcerResponse?: EnforcerResponse;
  executionSnapshot: ExecutionSnapshot;
}
