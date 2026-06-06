import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { pageMeta } from "@/lib/seo";
import { BundeslandFilter } from "@/components/transparency/BundeslandFilter";
import { TransparencyIndexGrid, buildKpis } from "@/components/transparency/TransparencyIndexGrid";
import { RateChart } from "@/components/transparency/RateChart";
import { AgentDisclaimer } from "@/components/transparency/AgentDisclaimer";
import { backend } from "@/lib/api/backend";
import { DUMMY_TRANSPARENCY_INDEX } from "@/data/transparency-dummy";

export const Route = createFileRoute("/transparenz")({
  component: TransparenzPage,
  head: () =>
    pageMeta({
      title: "Transparenz-Index — Familienverfahren in Österreich",
      description: "Aggregierte Daten zu Verfahrensdauer, Anhörungen und strukturellen Mustern im Kinderschutz — für mehr Transparenz.",
      path: "/transparenz",
    }),
});

function TransparenzPage() {
  const [bundesland, setBundesland] = useState<string | undefined>();
  const [index, setIndex] = useState(DUMMY_TRANSPARENCY_INDEX);
  const [blCounts, setBlCounts] = useState<{ name: string; hasEnoughData: boolean }[]>();

  useEffect(() => {
    backend.transparency
      .bundeslaender()
      .then((r) => setBlCounts(r.bundeslaender))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const load = bundesland
      ? backend.transparency.indexByBundesland(bundesland)
      : backend.transparency.index();
    load
      .then(setIndex)
      .catch(() => setIndex(DUMMY_TRANSPARENCY_INDEX));
  }, [bundesland]);

  const kpis = buildKpis(index);
  const chartData = index.hasEnoughData
    ? [
        { label: "Kontaktabbruch", rate: index.contactBreakRate ?? 0 },
        { label: "Kind angehört", rate: index.childHeardRate ?? 0 },
        { label: "Gutachten", rate: index.expertReportRate ?? 0 },
        { label: "Entscheidung geändert", rate: index.decisionChangedRate ?? 0 },
        { label: "Rekurs erfolgreich", rate: index.appealSuccessRate ?? 0 },
      ]
    : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-7xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground">← Startseite</Link>
        <p className="eyebrow mt-6 text-muted-foreground">Transparenz-Index</p>
        <h1 className="display mt-2 text-4xl md:text-5xl">Für faire Verfahren. Für nachvollziehbare Entscheidungen.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Aggregierte Verfahrensmerkmale aus Fall-Checks, anonymen Meldungen und freiwilligen Beiträgen — ohne Namen, ohne Einzelfall-Identifikation.
        </p>

        <div className="mt-10">
          <BundeslandFilter selected={bundesland} onSelect={setBundesland} counts={blCounts} />
        </div>

        <div className="mt-10">
          <TransparencyIndexGrid
            kpis={kpis}
            hasEnoughData={index.hasEnoughData}
            kAnonymity={index.kAnonymity}
          />
        </div>

        {chartData.length > 0 && (
          <div className="mt-12">
            <h2 className="font-serif text-2xl">Strukturelle Kennzahlen</h2>
            <p className="mt-2 text-sm text-muted-foreground">Anteile dokumentierter Verfahren — nicht als Schuldzuweisung.</p>
            <div className="mt-6">
              <RateChart data={chartData} />
            </div>
          </div>
        )}

        <section className="mt-16 rounded-2xl border border-border bg-secondary/20 p-8">
          <h2 className="font-serif text-xl">Was die Daten bedeuten</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>Der Score misst Dokumentationsvollständigkeit — nicht „wer Recht hat".</li>
            <li>Werte erscheinen erst ab {index.kAnonymity} ähnlichen Fällen pro Region (k-Anonymität).</li>
            <li>Keine Richter, keine konkreten Behörden, keine Wiedererkennung einzelner Familien.</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link to="/fall-check" className="rounded-full bg-foreground px-5 py-2.5 text-sm text-background">
              Fall-Check starten
            </Link>
            <Link to="/faelle" className="rounded-full border border-border px-5 py-2.5 text-sm">
              Fallbibliothek
            </Link>
            <Link to="/dunkelziffer" className="rounded-full border border-border px-5 py-2.5 text-sm">
              Dunkelziffer melden
            </Link>
          </div>
        </section>

        <div className="mt-10">
          <AgentDisclaimer />
        </div>
      </main>
      <Footer />
    </div>
  );
}
