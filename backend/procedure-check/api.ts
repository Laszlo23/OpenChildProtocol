import { api, APIError } from "encore.dev/api";
import { db } from "../shared/db";

interface SubmitCheckRequest {
  bundesland: string;
  childHeard: boolean;
  bothParentsHeard: boolean;
  expertReport: boolean;
  bothSidesDocs: boolean;
  documentedViolence: boolean;
  contactBreakMonths: number;
  decisionChanged: boolean;
  openDeadlines: boolean;
  legalRepresentation: boolean;
  userId?: string;
  contributeToIndex?: boolean;
}

interface ScoreBreakdownItem {
  criterion: string;
  met: boolean;
  points: number;
}

interface SubmitCheckResponse {
  id: string;
  transparencyScore: number;
  scoreBreakdown: ScoreBreakdownItem[];
}

interface CheckResultResponse {
  id: string;
  bundesland: string;
  transparencyScore: number;
  scoreBreakdown: ScoreBreakdownItem[];
  createdAt: string;
}

function calculateScore(req: SubmitCheckRequest): { score: number; breakdown: ScoreBreakdownItem[] } {
  const criteria: { criterion: string; met: boolean; points: number }[] = [
    { criterion: "Kind persönlich angehört", met: req.childHeard, points: 15 },
    { criterion: "Beide Eltern angehört", met: req.bothParentsHeard, points: 12 },
    { criterion: "Gutachten vorhanden", met: req.expertReport, points: 10 },
    { criterion: "Dokumente beider Seiten berücksichtigt", met: req.bothSidesDocs, points: 12 },
    { criterion: "Gewalt dokumentiert (Transparenz)", met: req.documentedViolence, points: 8 },
    { criterion: "Entscheidung später geändert (Nachvollziehbarkeit)", met: req.decisionChanged, points: 8 },
    { criterion: "Offene Fristen bekannt", met: req.openDeadlines, points: 10 },
    { criterion: "Rechtsvertretung vorhanden", met: req.legalRepresentation, points: 15 },
    {
      criterion: "Kontaktabbruch dokumentiert (≤3 Monate)",
      met: req.contactBreakMonths <= 3,
      points: 10,
    },
  ];

  const score = Math.min(100, criteria.reduce((sum, c) => sum + (c.met ? c.points : 0), 0));
  return { score, breakdown: criteria };
}

export const submit = api(
  { expose: true, method: "POST", path: "/procedure-check/submit" },
  async (req: SubmitCheckRequest): Promise<SubmitCheckResponse> => {
    const { score, breakdown } = calculateScore(req);

    const row = await db.queryRow<{ id: string }>`
      INSERT INTO procedure_checks (
        user_id, bundesland, child_heard, both_parents_heard, expert_report, both_sides_docs,
        documented_violence, contact_break_months, decision_changed, open_deadlines, legal_representation,
        transparency_score, score_breakdown
      ) VALUES (
        ${req.userId ?? null}, ${req.bundesland}, ${req.childHeard}, ${req.bothParentsHeard},
        ${req.expertReport}, ${req.bothSidesDocs}, ${req.documentedViolence}, ${req.contactBreakMonths},
        ${req.decisionChanged}, ${req.openDeadlines}, ${req.legalRepresentation},
        ${score}, ${JSON.stringify(breakdown)}::jsonb
      ) RETURNING id
    `;

    if (req.contributeToIndex !== false) {
      await db.exec`
        INSERT INTO procedure_facts (
          bundesland, duration_months, contact_break, child_heard, expert_report,
          decision_changed, appeal_successful, source
        ) VALUES (
          ${req.bundesland}, ${Math.max(req.contactBreakMonths, 1)}, ${req.contactBreakMonths > 0},
          ${req.childHeard}, ${req.expertReport}, ${req.decisionChanged}, false, 'procedure_check'
        )
      `;
    }

    return { id: row!.id, transparencyScore: score, scoreBreakdown: breakdown };
  },
);

export const getResult = api(
  { expose: true, method: "GET", path: "/procedure-check/result/:id" },
  async ({ id }: { id: string }): Promise<CheckResultResponse> => {
    const row = await db.queryRow<{
      id: string;
      bundesland: string;
      transparency_score: number;
      score_breakdown: ScoreBreakdownItem[];
      created_at: Date;
    }>`
      SELECT id, bundesland, transparency_score, score_breakdown, created_at
      FROM procedure_checks WHERE id = ${id}
    `;
    if (!row) throw APIError.notFound("result not found");
    return {
      id: row.id,
      bundesland: row.bundesland,
      transparencyScore: row.transparency_score,
      scoreBreakdown: row.score_breakdown,
      createdAt: row.created_at.toISOString(),
    };
  },
);
