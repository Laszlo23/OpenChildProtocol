import { api, APIError } from "encore.dev/api";
import { db } from "../shared/db";

interface PublicCaseSummary {
  slug: string;
  title: string;
  summary: string;
  bundesland: string;
  topic: string;
  durationMonths?: number;
  outcome?: string;
  childHeard: boolean;
  decisionChanged: boolean;
  status: string;
}

interface TimelineItem {
  occurredAt: string;
  title: string;
  description: string;
}

interface PublishedDocSummary {
  id: string;
  title: string;
  redactedCid: string;
}

interface PublicCaseDetail extends PublicCaseSummary {
  facts: string[];
  timeline: TimelineItem[];
  documents: PublishedDocSummary[];
}

interface ListPublicCasesResponse {
  cases: PublicCaseSummary[];
}

interface ListFilters {
  bundesland?: string;
  topic?: string;
  childHeard?: string;
  decisionChanged?: string;
  status?: string;
}

export const list = api(
  { expose: true, method: "GET", path: "/public-cases" },
  async (filters: ListFilters): Promise<ListPublicCasesResponse> => {
    const cases: PublicCaseSummary[] = [];
    for await (const row of db.query<{
      slug: string;
      title: string;
      summary: string;
      bundesland: string;
      topic: string;
      duration_months: number | null;
      outcome: string | null;
      child_heard: boolean;
      decision_changed: boolean;
      status: string;
    }>`
      SELECT slug, title, summary, bundesland, topic, duration_months, outcome, child_heard, decision_changed, status
      FROM public_case_profiles
      WHERE status != 'pending'
      ORDER BY created_at DESC
    `) {
      if (filters.bundesland && row.bundesland !== filters.bundesland) continue;
      if (filters.topic && row.topic !== filters.topic) continue;
      if (filters.childHeard === "true" && !row.child_heard) continue;
      if (filters.childHeard === "false" && row.child_heard) continue;
      if (filters.decisionChanged === "true" && !row.decision_changed) continue;
      if (filters.decisionChanged === "false" && row.decision_changed) continue;
      if (filters.status && row.status !== filters.status) continue;

      cases.push({
        slug: row.slug,
        title: row.title,
        summary: row.summary,
        bundesland: row.bundesland,
        topic: row.topic,
        ...(row.duration_months != null ? { durationMonths: row.duration_months } : {}),
        ...(row.outcome ? { outcome: row.outcome } : {}),
        childHeard: row.child_heard,
        decisionChanged: row.decision_changed,
        status: row.status,
      });
    }
    return { cases };
  },
);

export const getBySlug = api(
  { expose: true, method: "GET", path: "/public-cases/:slug" },
  async ({ slug }: { slug: string }): Promise<PublicCaseDetail> => {
    const row = await db.queryRow<{
      id: string;
      slug: string;
      title: string;
      summary: string;
      bundesland: string;
      topic: string;
      duration_months: number | null;
      outcome: string | null;
      child_heard: boolean;
      decision_changed: boolean;
      status: string;
      facts: string[];
    }>`
      SELECT id, slug, title, summary, bundesland, topic, duration_months, outcome, child_heard, decision_changed, status, facts
      FROM public_case_profiles WHERE slug = ${slug} AND status != 'pending'
    `;
    if (!row) throw APIError.notFound("case not found");

    const timeline: TimelineItem[] = [];
    for await (const t of db.query<{ occurred_at: Date; title: string; description: string }>`
      SELECT occurred_at, title, description FROM public_case_timeline
      WHERE case_profile_id = ${row.id} ORDER BY sort_order ASC
    `) {
      timeline.push({
        occurredAt: t.occurred_at.toISOString(),
        title: t.title,
        description: t.description,
      });
    }

    const documents: PublishedDocSummary[] = [];
    for await (const d of db.query<{ id: string; title: string; redacted_cid: string }>`
      SELECT id, title, redacted_cid FROM published_documents
      WHERE case_profile_id = ${row.id} AND status = 'approved'
    `) {
      documents.push({ id: d.id, title: d.title, redactedCid: d.redacted_cid });
    }

    return {
      slug: row.slug,
      title: row.title,
      summary: row.summary,
      bundesland: row.bundesland,
      topic: row.topic,
      ...(row.duration_months != null ? { durationMonths: row.duration_months } : {}),
      ...(row.outcome ? { outcome: row.outcome } : {}),
      childHeard: row.child_heard,
      decisionChanged: row.decision_changed,
      status: row.status,
      facts: row.facts ?? [],
      timeline,
      documents,
    };
  },
);

interface SubmitCaseRequest {
  title: string;
  summary: string;
  bundesland: string;
  topic: string;
}

export const submit = api(
  { expose: true, method: "POST", path: "/public-cases" },
  async (req: SubmitCaseRequest): Promise<{ slug: string; status: string }> => {
    const slug = req.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 40) + "-" + Date.now().toString(36);
    await db.exec`
      INSERT INTO public_case_profiles (slug, title, summary, bundesland, topic, status)
      VALUES (${slug}, ${req.title}, ${req.summary}, ${req.bundesland}, ${req.topic}, 'pending')
    `;
    return { slug, status: "pending" };
  },
);
