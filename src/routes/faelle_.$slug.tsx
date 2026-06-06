import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { CASE_TOPICS, DUMMY_PUBLIC_CASES } from "@/data/transparency-dummy";
import { AgentDisclaimer } from "@/components/transparency/AgentDisclaimer";
import { backend } from "@/lib/api/backend";

export const Route = createFileRoute("/faelle_/$slug")({
  component: FallDetailPage,
});

function FallDetailPage() {
  const { slug } = Route.useParams();
  const [detail, setDetail] = useState<{
    title: string;
    summary: string;
    bundesland: string;
    topic: string;
    durationMonths?: number;
    outcome?: string;
    childHeard: boolean;
    decisionChanged: boolean;
    status: string;
    facts: string[];
    timeline: { occurredAt: string; title: string; description: string }[];
    documents: { id: string; title: string; redactedCid: string }[];
  } | null>(null);

  useEffect(() => {
    const dummy = DUMMY_PUBLIC_CASES.find((c) => c.slug === slug);
    backend.publicCases
      .get(slug)
      .then(setDetail)
      .catch(() => {
        if (dummy) {
          setDetail({
            ...dummy,
            facts: [
              "Kind im Schulalter, beide Eltern am Verfahren beteiligt.",
              "Sachverständigengutachten lag vor.",
            ],
            timeline: [
              {
                occurredAt: new Date(Date.now() - 86400000 * 90).toISOString(),
                title: "Erstantrag",
                description: "Verfahren eingeleitet",
              },
            ],
            documents: [],
          });
        }
      });
  }, [slug]);

  if (!detail) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <main className="mx-auto max-w-3xl px-6 py-32">
          <p className="text-muted-foreground">Fall wird geladen…</p>
        </main>
        <Footer />
      </div>
    );
  }

  const topicLabel = CASE_TOPICS.find((t) => t.id === detail.topic)?.label ?? detail.topic;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-32 md:px-10">
        <Link to="/faelle" className="text-sm text-muted-foreground">← Fallbibliothek</Link>
        <div className="mt-6 flex flex-wrap gap-2">
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs">{detail.bundesland}</span>
          <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs text-accent">{topicLabel}</span>
        </div>
        <h1 className="display mt-4 text-4xl">{detail.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{detail.summary}</p>

        {detail.facts.length > 0 && (
          <section className="mt-10">
            <h2 className="font-serif text-xl">Anonyme Fakten</h2>
            <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-muted-foreground">
              {detail.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
        )}

        {detail.timeline.length > 0 && (
          <section className="mt-10">
            <h2 className="font-serif text-xl">Timeline</h2>
            <ol className="mt-6 space-y-6 border-l border-border pl-6">
              {detail.timeline.map((t) => (
                <li key={t.title + t.occurredAt} className="relative">
                  <span className="absolute -left-[1.6rem] top-1 h-2.5 w-2.5 rounded-full bg-accent" />
                  <p className="text-xs text-muted-foreground">
                    {new Date(t.occurredAt).toLocaleDateString("de-AT")}
                  </p>
                  <p className="font-medium">{t.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {detail.documents.length > 0 && (
          <section className="mt-10">
            <h2 className="font-serif text-xl">Geschwärzte Dokumente</h2>
            <ul className="mt-4 space-y-2">
              {detail.documents.map((d) => (
                <li key={d.id} className="rounded-xl border border-border px-4 py-3 text-sm">
                  {d.title}
                  <span className="ml-2 text-xs text-muted-foreground">CID: {d.redactedCid.slice(0, 16)}…</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-12">
          <AgentDisclaimer />
        </div>
      </main>
      <Footer />
    </div>
  );
}
