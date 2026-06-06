import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { AnonymousReportForm } from "@/components/transparency/AnonymousReportForm";
import { AgentDisclaimer } from "@/components/transparency/AgentDisclaimer";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/dunkelziffer")({
  component: DunkelzifferPage,
  head: () =>
    pageMeta({
      title: "Dunkelziffer melden — anonym & sicher",
      description: "Strukturelle Muster im Kinderschutz sichtbar machen — anonyme Meldung ohne Namen, für den Transparenz-Index.",
      path: "/dunkelziffer",
    }),
});

function DunkelzifferPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-2xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground">← Startseite</Link>
        <h1 className="display mt-6 text-4xl">Dunkelziffer melden</h1>
        <p className="mt-2 text-muted-foreground">
          Viele Fälle werden nie dokumentiert. Ihre anonyme Meldung hilft, strukturelle Muster sichtbar zu machen — ohne Sie zu identifizieren.
        </p>

        <div className="mt-10 rounded-2xl border border-border p-8">
          <AnonymousReportForm />
        </div>

        <div className="mt-8">
          <AgentDisclaimer />
        </div>
      </main>
      <Footer />
    </div>
  );
}
