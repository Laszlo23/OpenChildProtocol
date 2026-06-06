import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { PublicCaseCard } from "@/components/transparency/PublicCaseCard";
import { PublicCaseFilters, type PublicCaseFiltersState } from "@/components/transparency/PublicCaseFilters";
import { AgentDisclaimer } from "@/components/transparency/AgentDisclaimer";
import { backend } from "@/lib/api/backend";
import { DUMMY_PUBLIC_CASES } from "@/data/transparency-dummy";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/faelle")({
  component: FaellePage,
  head: () =>
    pageMeta({
      title: "Fallbibliothek — anonymisierte Verfahren",
      description: "Echte Muster aus Familienverfahren — anonymisiert, für Transparenz und zum Lernen für Eltern und Fachkräfte.",
      path: "/faelle",
    }),
});

function FaellePage() {
  const [filters, setFilters] = useState<PublicCaseFiltersState>({});
  const [cases, setCases] = useState(DUMMY_PUBLIC_CASES);

  useEffect(() => {
    backend.publicCases
      .list(filters)
      .then((r) => {
        if (r.cases.length > 0) setCases(r.cases);
      })
      .catch(() => {});
  }, [filters]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-7xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground">← Startseite</Link>
        <h1 className="display mt-6 text-4xl">Fallbibliothek</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Anonymisierte Verfahrensberichte — geschwärzt, moderiert, ohne Personenbezug.
        </p>

        <div className="mt-8">
          <PublicCaseFilters filters={filters} onChange={setFilters} />
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map((c) => (
            <PublicCaseCard key={c.slug} c={c} />
          ))}
        </div>

        {cases.length === 0 && (
          <p className="mt-10 text-sm text-muted-foreground">Keine Fälle für diese Filter — versuchen Sie andere Kriterien.</p>
        )}

        <div className="mt-12">
          <AgentDisclaimer />
        </div>
      </main>
      <Footer />
    </div>
  );
}
