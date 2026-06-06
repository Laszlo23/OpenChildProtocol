import { Link } from "@tanstack/react-router";
import { CASE_TOPICS } from "@/data/transparency-dummy";

export interface PublicCaseItem {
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

const STATUS_LABELS: Record<string, string> = {
  laufend: "Laufend",
  abgeschlossen: "Abgeschlossen",
  entscheidung_geaendert: "Entscheidung geändert",
};

export function PublicCaseCard({ c }: { c: PublicCaseItem }) {
  const topicLabel = CASE_TOPICS.find((t) => t.id === c.topic)?.label ?? c.topic;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-background p-6 transition hover:border-accent/40">
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs">{c.bundesland}</span>
        <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs text-accent">{topicLabel}</span>
        <span className="rounded-full border border-border px-2.5 py-0.5 text-xs">{STATUS_LABELS[c.status] ?? c.status}</span>
      </div>
      <h3 className="mt-4 font-serif text-xl text-foreground">{c.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{c.summary}</p>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        {c.durationMonths != null && <span>{c.durationMonths} Monate</span>}
        <span>{c.childHeard ? "Kind angehört" : "Kind nicht angehört"}</span>
        {c.decisionChanged && <span>Entscheidung geändert</span>}
      </div>
      <Link to="/faelle/$slug" params={{ slug: c.slug }} className="mt-6 text-sm font-medium underline underline-offset-4">
        Fall ansehen →
      </Link>
    </article>
  );
}
