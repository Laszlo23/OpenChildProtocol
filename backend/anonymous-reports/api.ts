import { api } from "encore.dev/api";
import { db } from "../shared/db";

interface AnonymousReportRequest {
  bundesland: string;
  problemType: string;
  durationMonths?: number;
  childHeard?: boolean;
  contactBreak?: boolean;
  expertReport?: boolean;
  decisionCorrected?: boolean;
  description: string;
}

interface AnonymousReportResponse {
  id: string;
  message: string;
}

export const submit = api(
  { expose: true, method: "POST", path: "/reports/anonymous" },
  async (req: AnonymousReportRequest): Promise<AnonymousReportResponse> => {
    const row = await db.queryRow<{ id: string }>`
      INSERT INTO anonymous_reports (
        bundesland, problem_type, duration_months, child_heard, contact_break,
        expert_report, decision_corrected, description
      ) VALUES (
        ${req.bundesland}, ${req.problemType}, ${req.durationMonths ?? null},
        ${req.childHeard ?? null}, ${req.contactBreak ?? null},
        ${req.expertReport ?? null}, ${req.decisionCorrected ?? null}, ${req.description}
      ) RETURNING id
    `;

    await db.exec`
      INSERT INTO procedure_facts (
        bundesland, duration_months, contact_break, child_heard, expert_report,
        decision_changed, appeal_successful, source
      ) VALUES (
        ${req.bundesland}, ${req.durationMonths ?? 0}, ${req.contactBreak ?? false},
        ${req.childHeard ?? false}, ${req.expertReport ?? false},
        ${req.decisionCorrected ?? false}, false, 'anonymous_report'
      )
    `;

    return {
      id: row!.id,
      message: "Ihre Meldung wurde anonym erfasst und fließt aggregiert in den Transparenz-Index.",
    };
  },
);
