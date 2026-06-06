/** Case memos — transparent parenting diary with mood observer scale. */

export type MoodScore = -2 | -1 | 0 | 1 | 2;

export type MemoType =
  | "general"
  | "photo_proof"
  | "official_meeting"
  | "judicial_concern";

export interface MemoMeta {
  officialWith?: string;
  location?: string;
  judgeName?: string;
  contradictsClaim?: string;
  attachmentName?: string;
  digitalCopy?: string;
}

export interface CaseMemo {
  id: string;
  caseId: string;
  body: string;
  moodScore: MoodScore | null;
  memoType: MemoType;
  witnesses: string[];
  meta: MemoMeta;
  authorId: string;
  authorRole: string;
  authorName: string;
  occurredAt: string;
  recordedAt: string;
  contentHash: string;
}

export interface MemoCreateInput {
  caseId: string;
  body: string;
  moodScore?: MoodScore | null;
  memoType?: MemoType;
  witnesses?: string[];
  meta?: MemoMeta;
  authorId: string;
  authorRole: string;
  authorName: string;
  occurredAt: string;
}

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

export const MEMO_TYPE_LABELS: Record<MemoType, { label: string; emoji: string; desc: string }> = {
  general: { label: "Allgemein", emoji: "📝", desc: "Kurze Beobachtung oder Notiz" },
  photo_proof: {
    label: "Foto-Nachweis",
    emoji: "📷",
    desc: "Foto mit/am Kind — Transparenz wenn das Gegenteil behauptet wird",
  },
  official_meeting: {
    label: "Offizieller Termin",
    emoji: "🏛️",
    desc: "Jugendamt, Gericht, Schule — wer, wann, was vereinbart wurde",
  },
  judicial_concern: {
    label: "Richterliche Benachteiligung",
    emoji: "⚖️",
    desc: "Wiederholte, unbegründete Benachteiligung — mit Zeugen dokumentieren",
  },
};

export function parseWitnesses(raw: string): string[] {
  return raw
    .split(/[,;\n]/)
    .map((w) => w.trim())
    .filter(Boolean);
}

export function formatWitnesses(witnesses: string[]): string {
  return witnesses.join("; ");
}

export function normalizeMemo(
  raw: Partial<CaseMemo> &
    Pick<
      CaseMemo,
      "id" | "caseId" | "body" | "occurredAt" | "recordedAt" | "contentHash" | "authorId" | "authorRole" | "authorName"
    >,
): CaseMemo {
  return {
    ...raw,
    moodScore: raw.moodScore ?? null,
    memoType: raw.memoType ?? "general",
    witnesses: raw.witnesses ?? [],
    meta: raw.meta ?? {},
  };
}

export function buildMemoHashPayload(
  input: MemoCreateInput,
  recordedAt: string,
): MemoHashPayload {
  const memoType = input.memoType ?? "general";
  const witnesses = input.witnesses ?? [];
  const meta = input.meta ?? {};
  return {
    caseId: input.caseId,
    body: input.body.trim(),
    moodScore: input.moodScore ?? null,
    memoType,
    witnesses: formatWitnesses(witnesses),
    meta: JSON.stringify(meta),
    authorId: input.authorId,
    authorRole: input.authorRole,
    authorName: input.authorName,
    occurredAt: input.occurredAt,
    recordedAt,
  };
}

export const MOOD_SCALE: {
  value: MoodScore;
  label: string;
  short: string;
  emoji: string;
  color: string;
}[] = [
  { value: -2, label: "Sehr traurig / belastet", short: "Sehr traurig", emoji: "😢", color: "hsl(0 70% 45%)" },
  { value: -1, label: "Traurig / niedergeschlagen", short: "Traurig", emoji: "😔", color: "hsl(15 65% 50%)" },
  { value: 0, label: "Wie üblich / neutral", short: "Wie üblich", emoji: "😐", color: "hsl(45 30% 55%)" },
  { value: 1, label: "Heiter / gut gelaunt", short: "Heiter", emoji: "🙂", color: "hsl(140 45% 45%)" },
  { value: 2, label: "Glücklich / strahlend", short: "Glücklich", emoji: "😊", color: "hsl(150 55% 40%)" },
];

export function moodLabel(score: MoodScore | null): string {
  if (score === null) return "Nicht bewertet";
  return MOOD_SCALE.find((m) => m.value === score)?.short ?? String(score);
}

export function moodMeta(score: MoodScore | null) {
  if (score === null) return null;
  return MOOD_SCALE.find((m) => m.value === score) ?? null;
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

export function formatMemoTimestamp(iso: string): string {
  return new Date(iso).toLocaleString("de-AT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatHashSnippet(hash: string, len = 8): string {
  return hash.slice(0, len).toUpperCase();
}

/** Chart data point for emotional trajectory */
export interface MoodChartPoint {
  date: string;
  label: string;
  mood: number | null;
  memoId: string;
  excerpt: string;
}

export function memosToChartPoints(memos: CaseMemo[]): MoodChartPoint[] {
  return [...memos]
    .filter((m) => m.moodScore !== null)
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
    .map((m) => ({
      date: m.occurredAt,
      label: new Date(m.occurredAt).toLocaleDateString("de-AT", { day: "2-digit", month: "short" }),
      mood: m.moodScore,
      memoId: m.id,
      excerpt: m.body.slice(0, 60) + (m.body.length > 60 ? "…" : ""),
    }));
}
