import { api } from "encore.dev/api";
import { db } from "../shared/db";

export const K_ANONYMITY = 5;

export const BUNDESLAENDER = [
  "Wien",
  "Niederösterreich",
  "Oberösterreich",
  "Steiermark",
  "Tirol",
  "Kärnten",
  "Salzburg",
  "Vorarlberg",
  "Burgenland",
] as const;

interface TransparencyIndexResponse {
  casesDocumented: number;
  avgDurationMonths?: number;
  contactBreakRate?: number;
  childHeardRate?: number;
  expertReportRate?: number;
  decisionChangedRate?: number;
  appealSuccessRate?: number;
  avgDaysToFirstHearing?: number;
  avgDaysToFirstContact?: number;
  kAnonymity: number;
  hasEnoughData: boolean;
  bundesland?: string;
}

interface BundeslandItem {
  name: string;
  hasEnoughData: boolean;
  count: number;
}

interface BundeslandListResponse {
  bundeslaender: BundeslandItem[];
}

async function aggregateIndex(bundesland?: string): Promise<TransparencyIndexResponse> {
  const countRow = bundesland
    ? await db.queryRow<{ count: number }>`
        SELECT COUNT(*)::int as count FROM procedure_facts WHERE bundesland = ${bundesland}
      `
    : await db.queryRow<{ count: number }>`
        SELECT COUNT(*)::int as count FROM procedure_facts
      `;

  const count = countRow?.count ?? 0;
  const hasEnoughData = count >= K_ANONYMITY;

  const base: TransparencyIndexResponse = {
    casesDocumented: hasEnoughData ? count : 0,
    kAnonymity: K_ANONYMITY,
    hasEnoughData,
    ...(bundesland ? { bundesland } : {}),
  };

  if (!hasEnoughData) return base;

  const stats = bundesland
    ? await db.queryRow<{
        avg_duration: number;
        contact_break_rate: number;
        child_heard_rate: number;
        expert_report_rate: number;
        decision_changed_rate: number;
        appeal_success_rate: number;
        avg_first_hearing: number;
        avg_first_contact: number;
      }>`
        SELECT
          AVG(duration_months)::float as avg_duration,
          AVG(CASE WHEN contact_break THEN 1.0 ELSE 0.0 END)::float as contact_break_rate,
          AVG(CASE WHEN child_heard THEN 1.0 ELSE 0.0 END)::float as child_heard_rate,
          AVG(CASE WHEN expert_report THEN 1.0 ELSE 0.0 END)::float as expert_report_rate,
          AVG(CASE WHEN decision_changed THEN 1.0 ELSE 0.0 END)::float as decision_changed_rate,
          AVG(CASE WHEN appeal_successful THEN 1.0 ELSE 0.0 END)::float as appeal_success_rate,
          AVG(days_to_first_hearing)::float as avg_first_hearing,
          AVG(days_to_first_contact)::float as avg_first_contact
        FROM procedure_facts WHERE bundesland = ${bundesland}
      `
    : await db.queryRow<{
        avg_duration: number;
        contact_break_rate: number;
        child_heard_rate: number;
        expert_report_rate: number;
        decision_changed_rate: number;
        appeal_success_rate: number;
        avg_first_hearing: number;
        avg_first_contact: number;
      }>`
        SELECT
          AVG(duration_months)::float as avg_duration,
          AVG(CASE WHEN contact_break THEN 1.0 ELSE 0.0 END)::float as contact_break_rate,
          AVG(CASE WHEN child_heard THEN 1.0 ELSE 0.0 END)::float as child_heard_rate,
          AVG(CASE WHEN expert_report THEN 1.0 ELSE 0.0 END)::float as expert_report_rate,
          AVG(CASE WHEN decision_changed THEN 1.0 ELSE 0.0 END)::float as decision_changed_rate,
          AVG(CASE WHEN appeal_successful THEN 1.0 ELSE 0.0 END)::float as appeal_success_rate,
          AVG(days_to_first_hearing)::float as avg_first_hearing,
          AVG(days_to_first_contact)::float as avg_first_contact
        FROM procedure_facts
      `;

  if (stats) {
    base.avgDurationMonths = Math.round((stats.avg_duration ?? 0) * 10) / 10;
    base.contactBreakRate = Math.round((stats.contact_break_rate ?? 0) * 100) / 100;
    base.childHeardRate = Math.round((stats.child_heard_rate ?? 0) * 100) / 100;
    base.expertReportRate = Math.round((stats.expert_report_rate ?? 0) * 100) / 100;
    base.decisionChangedRate = Math.round((stats.decision_changed_rate ?? 0) * 100) / 100;
    base.appealSuccessRate = Math.round((stats.appeal_success_rate ?? 0) * 100) / 100;
    base.avgDaysToFirstHearing = Math.round(stats.avg_first_hearing ?? 0);
    base.avgDaysToFirstContact = Math.round(stats.avg_first_contact ?? 0);
  }

  return base;
}

export const getIndex = api(
  { expose: true, method: "GET", path: "/transparency/index" },
  async (): Promise<TransparencyIndexResponse> => aggregateIndex(),
);

export const getIndexByBundesland = api(
  { expose: true, method: "GET", path: "/transparency/index/:bundesland" },
  async ({ bundesland }: { bundesland: string }): Promise<TransparencyIndexResponse> =>
    aggregateIndex(bundesland),
);

export const listBundeslaender = api(
  { expose: true, method: "GET", path: "/transparency/bundeslaender" },
  async (): Promise<BundeslandListResponse> => {
    const bundeslaender: BundeslandItem[] = [];
    for (const name of BUNDESLAENDER) {
      const row = await db.queryRow<{ count: number }>`
        SELECT COUNT(*)::int as count FROM procedure_facts WHERE bundesland = ${name}
      `;
      const count = row?.count ?? 0;
      bundeslaender.push({ name, count, hasEnoughData: count >= K_ANONYMITY });
    }
    return { bundeslaender };
  },
);

export { aggregateIndex };
