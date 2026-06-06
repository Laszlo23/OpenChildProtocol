import { api } from "encore.dev/api";
import { db, type UserRole } from "../shared/db";
import { buildMemoHashPayload, hashMemoPayload } from "../shared/memo-hash";

export type MemoType = "general" | "photo_proof" | "official_meeting" | "judicial_concern";

export interface CaseMemoResponse {
  id: string;
  caseId: string;
  body: string;
  moodScore: number | null;
  memoType: MemoType;
  witnesses: string[];
  meta: Record<string, unknown>;
  authorId: string;
  authorRole: UserRole;
  authorName: string;
  occurredAt: string;
  recordedAt: string;
  contentHash: string;
}

interface CreateMemoRequest {
  caseId: string;
  authorId: string;
  authorRole: UserRole;
  authorName: string;
  body: string;
  moodScore?: number | null;
  memoType?: MemoType;
  witnesses?: string[];
  meta?: Record<string, unknown>;
  occurredAt?: string;
}

function rowToMemo(row: {
  id: string;
  case_id: string;
  body: string;
  mood_score: number | null;
  memo_type: string | null;
  witnesses: string[] | null;
  meta: Record<string, unknown> | null;
  author_id: string | null;
  author_role: UserRole;
  author_name: string;
  occurred_at: Date;
  recorded_at: Date;
  content_hash: string;
}): CaseMemoResponse {
  return {
    id: row.id,
    caseId: row.case_id,
    body: row.body,
    moodScore: row.mood_score,
    memoType: (row.memo_type as MemoType) || "general",
    witnesses: row.witnesses ?? [],
    meta: row.meta ?? {},
    authorId: row.author_id ?? "",
    authorRole: row.author_role,
    authorName: row.author_name,
    occurredAt: row.occurred_at.toISOString(),
    recordedAt: row.recorded_at.toISOString(),
    contentHash: row.content_hash,
  };
}

const EVENT_TITLES: Record<MemoType, string> = {
  general: "Fall-Memo",
  photo_proof: "Foto-Nachweis",
  official_meeting: "Offizieller Termin",
  judicial_concern: "Richterliche Benachteiligung",
};

export const createMemo = api(
  { expose: true, method: "POST", path: "/board/memos" },
  async (req: CreateMemoRequest): Promise<CaseMemoResponse> => {
    const trimmed = req.body.trim();
    if (!trimmed) throw new Error("Memo darf nicht leer sein");

    const occurredAt = req.occurredAt ? new Date(req.occurredAt) : new Date();
    const recordedAt = new Date();
    const memoType = req.memoType ?? "general";
    const witnesses = req.witnesses ?? [];
    const meta = req.meta ?? {};

    const moodScore =
      req.moodScore === undefined || req.moodScore === null
        ? null
        : Math.max(-2, Math.min(2, Math.round(req.moodScore)));

    const contentHash = await hashMemoPayload(
      buildMemoHashPayload({
        caseId: req.caseId,
        body: trimmed,
        moodScore,
        memoType,
        witnesses,
        meta,
        authorId: req.authorId,
        authorRole: req.authorRole,
        authorName: req.authorName,
        occurredAt: occurredAt.toISOString(),
        recordedAt: recordedAt.toISOString(),
      }),
    );

    const row = await db.queryRow<{
      id: string;
      case_id: string;
      body: string;
      mood_score: number | null;
      memo_type: string | null;
      witnesses: string[] | null;
      meta: Record<string, unknown> | null;
      author_id: string | null;
      author_role: UserRole;
      author_name: string;
      occurred_at: Date;
      recorded_at: Date;
      content_hash: string;
    }>`
      INSERT INTO case_memos (
        case_id, body, mood_score, memo_type, witnesses, meta,
        author_id, author_role, author_name, occurred_at, recorded_at, content_hash
      )
      VALUES (
        ${req.caseId}, ${trimmed}, ${moodScore}, ${memoType}, ${witnesses},
        ${JSON.stringify(meta)}::jsonb,
        ${req.authorId}, ${req.authorRole}, ${req.authorName},
        ${occurredAt}, ${recordedAt}, ${contentHash}
      )
      RETURNING id, case_id, body, mood_score, memo_type, witnesses, meta,
                author_id, author_role, author_name, occurred_at, recorded_at, content_hash
    `;

    const excerpt = trimmed.slice(0, 120);
    await db.exec`
      INSERT INTO case_events (case_id, event_type, title, body, occurred_at, created_by)
      VALUES (
        ${req.caseId}, 'memo', ${EVENT_TITLES[memoType]},
        ${witnesses.length ? `[Zeugen: ${witnesses.join(", ")}] ` : ""}${excerpt},
        ${occurredAt}, ${req.authorId}
      )
    `;

    return rowToMemo(row!);
  },
);

export const listMemos = api(
  { expose: true, method: "GET", path: "/board/memos/:caseId" },
  async ({ caseId }: { caseId: string }): Promise<{ memos: CaseMemoResponse[] }> => {
    const memos: CaseMemoResponse[] = [];
    for await (const row of db.query<{
      id: string;
      case_id: string;
      body: string;
      mood_score: number | null;
      memo_type: string | null;
      witnesses: string[] | null;
      meta: Record<string, unknown> | null;
      author_id: string | null;
      author_role: UserRole;
      author_name: string;
      occurred_at: Date;
      recorded_at: Date;
      content_hash: string;
    }>`
      SELECT id, case_id, body, mood_score, memo_type, witnesses, meta,
             author_id, author_role, author_name, occurred_at, recorded_at, content_hash
      FROM case_memos WHERE case_id = ${caseId}
      ORDER BY occurred_at DESC, recorded_at DESC
    `) {
      memos.push(rowToMemo(row));
    }
    return { memos };
  },
);
