/** Canonical SHA-256 for memo integrity (client + server must match). */

export interface MemoHashPayload {
  caseId: string;
  body: string;
  moodScore: number | null;
  memoType: string;
  witnesses: string;
  meta: string;
  authorId: string;
  authorRole: string;
  authorName: string;
  occurredAt: string;
  recordedAt: string;
}

export async function hashMemoPayload(payload: MemoHashPayload): Promise<string> {
  const keys = Object.keys(payload).sort() as (keyof MemoHashPayload)[];
  const canonical: Record<string, string | number | null> = {};
  for (const k of keys) canonical[k] = payload[k];
  const bytes = new TextEncoder().encode(JSON.stringify(canonical));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function buildMemoHashPayload(input: {
  caseId: string;
  body: string;
  moodScore: number | null;
  memoType?: string;
  witnesses?: string[];
  meta?: Record<string, unknown>;
  authorId: string;
  authorRole: string;
  authorName: string;
  occurredAt: string;
  recordedAt: string;
}): MemoHashPayload {
  const witnesses = input.witnesses ?? [];
  return {
    caseId: input.caseId,
    body: input.body.trim(),
    moodScore: input.moodScore,
    memoType: input.memoType ?? "general",
    witnesses: witnesses.join("; "),
    meta: JSON.stringify(input.meta ?? {}),
    authorId: input.authorId,
    authorRole: input.authorRole,
    authorName: input.authorName,
    occurredAt: input.occurredAt,
    recordedAt: input.recordedAt,
  };
}
