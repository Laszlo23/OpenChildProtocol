import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { TransparencyScoreRing } from "@/components/transparency/TransparencyScoreRing";
import { AgentDisclaimer } from "@/components/transparency/AgentDisclaimer";
import { backend } from "@/lib/api/backend";
import { loadProcedureResult, type ProcedureCheckResult } from "@/lib/procedure-check";

export const Route = createFileRoute("/fall-check_/ergebnis/$id")({
  component: FallCheckResultPage,
});

function FallCheckResultPage() {
  const { id } = Route.useParams();
  const [result, setResult] = useState<ProcedureCheckResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const cached = loadProcedureResult(id);
      if (cached) {
        setResult(cached);
        setLoading(false);
        return;
      }
      if (id === "demo" || id === "local") {
        setLoading(false);
        return;
      }
      try {
        const r = await backend.procedureCheck.result(id);
        setResult({
          id: r.id,
          bundesland: r.bundesland,
          transparencyScore: r.transparencyScore,
          scoreBreakdown: r.scoreBreakdown,
          recommendations: [],
          createdAt: r.createdAt,
        });
      } catch {
        const fallback = loadProcedureResult("local");
        if (fallback) setResult(fallback);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <main className="mx-auto max-w-2xl px-6 py-32 text-center text-muted-foreground">Ergebnis wird geladen…</main>
        <Footer />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <main className="mx-auto max-w-2xl px-6 py-32 md:px-10">
          <p className="text-muted-foreground">Kein Ergebnis gefunden. Bitte Fall-Check erneut durchführen.</p>
          <Link to="/fall-check" className="mt-6 inline-block rounded-full bg-foreground px-5 py-2.5 text-sm text-background">
            Fall-Check starten
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-2xl px-6 py-32 md:px-10">
        <Link to="/fall-check" className="text-sm text-muted-foreground">← Fall-Check</Link>
        <h1 className="display mt-6 text-4xl">Verfahrens-Transparenz-Score</h1>
        <p className="mt-2 text-muted-foreground">
          {result.bundesland ? `${result.bundesland} · ` : ""}Dokumentationsvollständigkeit — keine Rechtsberatung.
        </p>

        <div className="mt-10 flex flex-col items-center rounded-2xl border border-border p-10">
          <TransparencyScoreRing score={result.transparencyScore} />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Je höher der Score, desto besser ist das Verfahren in den genannten Punkten dokumentiert und nachvollziehbar.
          </p>
        </div>

        {result.scoreBreakdown.length > 0 && (
          <ul className="mt-10 space-y-3">
            {result.scoreBreakdown.map((item) => (
              <li
                key={item.criterion}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                  item.met ? "border-accent/30 bg-accent/5" : "border-border"
                }`}
              >
                <span>{item.criterion}</span>
                <span className="text-muted-foreground">{item.met ? `+${item.points}` : "—"}</span>
              </li>
            ))}
          </ul>
        )}

        {result.recommendations.length > 0 && (
          <div className="mt-10 rounded-xl border border-accent/25 bg-accent/5 p-6">
            <h2 className="font-serif text-lg">Empfehlungen — immer mit dem Kind im Blick</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {result.recommendations.map((tip) => (
                <li key={tip}>• {tip}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-10 flex flex-wrap gap-4">
          <Link to="/app/vault" className="rounded-full bg-foreground px-5 py-2.5 text-sm text-background">
            Fall dokumentieren
          </Link>
          <Link to="/transparenz" className="rounded-full border border-border px-5 py-2.5 text-sm">
            Transparenz-Index
          </Link>
          <Link to="/faelle" className="rounded-full border border-border px-5 py-2.5 text-sm">
            Fallbibliothek
          </Link>
        </div>

        <div className="mt-8">
          <AgentDisclaimer />
        </div>
      </main>
      <Footer />
    </div>
  );
}
