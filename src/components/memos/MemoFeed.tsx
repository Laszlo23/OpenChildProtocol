import { moodMeta, MEMO_TYPE_LABELS, type CaseMemo } from "@/lib/case-memo";
import { MemoTrustBadge } from "./MemoTrustBadge";

const ROLE_LABELS: Record<string, string> = {
  parent: "Elternteil",
  foster: "Pflegeeltern",
  lawyer: "Anwalt",
  psychologist: "Psychologe",
  authority: "Behörde",
  supporter: "Vertrauensperson",
};

interface MemoFeedProps {
  memos: CaseMemo[];
}

export function MemoFeed({ memos }: MemoFeedProps) {
  if (memos.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        Noch keine Memos — der erste Eintrag startet die nachvollziehbare Chronik für Ihr Kind.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {memos.map((m) => {
        const mood = moodMeta(m.moodScore);
        const typeInfo = MEMO_TYPE_LABELS[m.memoType] ?? MEMO_TYPE_LABELS.general;
        return (
          <li key={m.id} className="rounded-xl border border-border bg-background p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              {m.memoType !== "general" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
                  {typeInfo.emoji} {typeInfo.label}
                </span>
              )}
              {mood && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
                  style={{ backgroundColor: `${mood.color}22`, color: mood.color }}
                >
                  <span aria-hidden>{mood.emoji}</span>
                  {mood.short}
                </span>
              )}
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">
                {ROLE_LABELS[m.authorRole] ?? m.authorRole} · {m.authorName}
              </span>
            </div>

            {m.meta.officialWith && (
              <p className="mt-2 text-xs text-muted-foreground">
                Gesprächspartner: {m.meta.officialWith}
                {m.meta.location ? ` · ${m.meta.location}` : ""}
              </p>
            )}
            {m.meta.judgeName && (
              <p className="mt-2 text-xs text-muted-foreground">Richter/in: {m.meta.judgeName}</p>
            )}
            {m.meta.contradictsClaim && (
              <p className="mt-2 rounded-lg border border-accent/20 bg-accent/5 px-3 py-2 text-xs">
                <span className="font-medium">Widerspruch zur Gegenbehauptung:</span> {m.meta.contradictsClaim}
              </p>
            )}
            {m.meta.attachmentName && (
              <p className="mt-2 text-xs text-muted-foreground">Anlage: {m.meta.attachmentName}</p>
            )}

            <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap">{m.body}</p>

            {m.witnesses.length > 0 && (
              <p className="mt-3 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Zeugen:</span> {m.witnesses.join(" · ")}
              </p>
            )}

            <div className="mt-4 border-t border-border/60 pt-3">
              <MemoTrustBadge
                occurredAt={m.occurredAt}
                recordedAt={m.recordedAt}
                contentHash={m.contentHash}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
