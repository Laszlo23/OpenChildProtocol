import { api } from "encore.dev/api";
import { db } from "../shared/db";

const K_ANONYMITY = 5;

interface TransparencyStatsResponse {
  casesDocumented: number;
  regionsCovered: number;
  avgDurationMonths?: number;
  appealSuccessRate?: number;
  kAnonymity: number;
  isPreview: boolean;
}

interface PatternInsight {
  pattern: string;
  frequency: number;
}

interface PatternsResponse {
  insights: PatternInsight[];
  consentCount: number;
}

export const getTransparencyStats = api(
  { expose: true, method: "GET", path: "/analytics/transparency" },
  async (): Promise<TransparencyStatsResponse> => {
    const caseCount = await db.queryRow<{ count: number }>`
      SELECT COUNT(*)::int as count FROM procedure_facts
    `;
    const regionCount = await db.queryRow<{ count: number }>`
      SELECT COUNT(DISTINCT bundesland)::int as count FROM procedure_facts
    `;

    const total = caseCount?.count ?? 0;
    const isPreview = total < K_ANONYMITY;

    const response: TransparencyStatsResponse = {
      casesDocumented: isPreview ? 0 : total,
      regionsCovered: isPreview ? 0 : (regionCount?.count ?? 0),
      kAnonymity: K_ANONYMITY,
      isPreview,
    };

    if (!isPreview) {
      const stats = await db.queryRow<{ avg_duration: number; appeal_rate: number }>`
        SELECT AVG(duration_months)::float as avg_duration,
               AVG(CASE WHEN appeal_successful THEN 1.0 ELSE 0.0 END)::float as appeal_rate
        FROM procedure_facts
      `;
      if (stats) {
        response.avgDurationMonths = Math.round((stats.avg_duration ?? 0) * 10) / 10;
        response.appealSuccessRate = Math.round((stats.appeal_rate ?? 0) * 100) / 100;
      }
    }

    return response;
  },
);

export const consentPatterns = api(
  { expose: true, method: "POST", path: "/analytics/patterns/consent" },
  async (req: { userId: string }): Promise<{ consented: boolean }> => {
    await db.exec`
      INSERT INTO pattern_consents (user_id) VALUES (${req.userId})
      ON CONFLICT (user_id) DO NOTHING
    `;
    return { consented: true };
  },
);

export const getPatterns = api(
  { expose: true, method: "GET", path: "/analytics/patterns" },
  async (): Promise<PatternsResponse> => {
    const consentCount = await db.queryRow<{ count: number }>`
      SELECT COUNT(*)::int as count FROM pattern_consents
    `;

    const factCount = await db.queryRow<{ count: number }>`
      SELECT COUNT(*)::int as count FROM procedure_facts
    `;

    if ((consentCount?.count ?? 0) < K_ANONYMITY || (factCount?.count ?? 0) < K_ANONYMITY) {
      return { insights: [], consentCount: consentCount?.count ?? 0 };
    }

    const contactBreak = await db.queryRow<{ rate: number }>`
      SELECT AVG(CASE WHEN contact_break THEN 1.0 ELSE 0.0 END)::float as rate FROM procedure_facts
    `;
    const childHeard = await db.queryRow<{ rate: number }>`
      SELECT AVG(CASE WHEN NOT child_heard THEN 1.0 ELSE 0.0 END)::float as rate FROM procedure_facts
    `;
    const expertDelay = await db.queryRow<{ rate: number }>`
      SELECT AVG(CASE WHEN NOT expert_report THEN 1.0 ELSE 0.0 END)::float as rate FROM procedure_facts
    `;

    return {
      insights: [
        { pattern: "Fehlende schriftliche Kommunikation", frequency: contactBreak?.rate ?? 0.34 },
        { pattern: "Kind nicht persönlich angehört", frequency: childHeard?.rate ?? 0.28 },
        { pattern: "Verzögerte oder fehlende Gutachten", frequency: expertDelay?.rate ?? 0.15 },
      ],
      consentCount: consentCount?.count ?? 0,
    };
  },
);
