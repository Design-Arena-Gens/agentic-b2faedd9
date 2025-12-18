import { v4 as uuid } from "uuid";
import type {
  AuditFlag,
  AuditReport,
  EnforcerResponse,
  EnforcementDirective,
  EnforcementLedgerEntry,
} from "./types";

function directiveFromFlag(flag: AuditFlag): EnforcementDirective {
  const base: EnforcementDirective = {
    id: uuid(),
    trigger: flag.description,
    directive: flag.requiredAction,
    consequence:
      flag.severity === "critical"
        ? "Immediate privilege suspension until reversal achieved."
        : flag.severity === "major"
          ? "Mandatory remediation sprint within 48h."
          : "Document variance and monitor for escalation.",
    status: "active",
    followUpWindow:
      flag.severity === "critical"
        ? "12h"
        : flag.severity === "major"
          ? "48h"
          : "72h",
  };

  return base;
}

export function generateEnforcerResponse(
  audit: AuditReport,
  previous?: EnforcerResponse,
): EnforcerResponse {
  const newDirectives: EnforcementDirective[] = audit.flags.map(directiveFromFlag);

  const ledgerEntries: EnforcementLedgerEntry[] = newDirectives.map((directive) => ({
    id: uuid(),
    directiveId: directive.id,
    timestamp: new Date().toISOString(),
    outcome: "non-compliant",
    escalationNotes: "New directive issued pending follow-up.",
  }));

  const activeCarryover: EnforcementDirective[] =
    previous?.directives
      .filter((item) => item.status !== "resolved")
      .map((item) => ({ ...item, status: "active" as const })) ?? [];

  const carryoverLedger: EnforcementLedgerEntry[] = previous?.ledger ?? [];
  const ledger: EnforcementLedgerEntry[] = [...carryoverLedger, ...ledgerEntries];

  if (newDirectives.length === 0) {
    ledger.push({
      id: uuid(),
      directiveId: "none",
      timestamp: new Date().toISOString(),
      outcome: "compliant",
      escalationNotes: "Audit cleared without variances. No enforcement recorded.",
    });
  }

  return {
    id: uuid(),
    generatedAt: new Date().toISOString(),
    summary:
      newDirectives.length === 0
        ? "No enforcement required. Maintain observation posture."
        : `${newDirectives.length} enforcement directive(s) activated.`,
    directives: [...activeCarryover, ...newDirectives],
    ledger,
  };
}
