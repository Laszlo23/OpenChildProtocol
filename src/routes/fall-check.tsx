import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { ProcedureCheckWizard, type ProcedureCheckAnswers } from "@/components/transparency/ProcedureCheckWizard";
import { AgentDisclaimer } from "@/components/transparency/AgentDisclaimer";
import { backend } from "@/lib/api/backend";
import { BUNDESLAENDER } from "@/data/transparency-dummy";
import { buildLocalProcedureResult, saveProcedureResult } from "@/lib/procedure-check";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/fall-check")({
  component: FallCheckPage,
  head: () =>
    pageMeta({
      title: "Fall-Check — Verfahrens-Transparenz-Score",
      description: "Prüfen Sie in wenigen Minuten, wie transparent Ihr Familienverfahren abläuft — kostenlos und ohne Anmeldung.",
      path: "/fall-check",
    }),
});

const INITIAL: ProcedureCheckAnswers = {
  bundesland: BUNDESLAENDER[0],
  childHeard: false,
  bothParentsHeard: false,
  expertReport: false,
  bothSidesDocs: false,
  documentedViolence: false,
  contactBreakMonths: 0,
  decisionChanged: false,
  openDeadlines: false,
  legalRepresentation: false,
};

function FallCheckPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(INITIAL);
  const [loading, setLoading] = useState(false);

  async function handleNext() {
    if (step < 9) {
      setStep((s) => s + 1);
      return;
    }
    setLoading(true);
    const localResult = buildLocalProcedureResult(answers, "local");
    saveProcedureResult(localResult);
    navigate({ to: "/fall-check/ergebnis/$id", params: { id: "local" } });

    try {
      const res = await backend.procedureCheck.submit(answers);
      const full = buildLocalProcedureResult(answers, res.id);
      full.transparencyScore = res.transparencyScore;
      full.scoreBreakdown = res.scoreBreakdown;
      saveProcedureResult(full);
      navigate({ to: "/fall-check/ergebnis/$id", params: { id: res.id }, replace: true });
    } catch {
      /* local result already shown */
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-2xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground">← Startseite</Link>
        <h1 className="display mt-6 text-4xl">Fall-Check</h1>
        <p className="mt-2 text-muted-foreground">
          10 Fragen zur dokumentierten Nachvollziehbarkeit Ihres Verfahrens — neutral, ohne Bewertung von Personen.
        </p>
        <div className="mt-10">
          <ProcedureCheckWizard
            step={step}
            answers={answers}
            onChange={setAnswers}
            onNext={loading ? () => {} : handleNext}
            onBack={() => setStep((s) => Math.max(0, s - 1))}
          />
          {loading && <p className="mt-4 text-sm text-muted-foreground">Ergebnis wird berechnet…</p>}
        </div>
        <div className="mt-8">
          <AgentDisclaimer />
        </div>
      </main>
      <Footer />
    </div>
  );
}
