import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/ki-hinweis")({
  head: () => ({
    meta: [{ title: "KI-Hinweis — KinderStimme Austria" }],
  }),
  component: KiHinweisPage,
});

function KiHinweisPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Zurück
        </Link>
        <h1 className="display mt-8 text-4xl">KI-Hinweis</h1>
        <div className="mt-10 space-y-6 text-sm leading-relaxed text-foreground/80">
          <section className="rounded-xl border border-accent/30 bg-accent/5 p-6">
            <p className="font-medium text-foreground">
              Der KI-Familienagent ersetzt keinen Anwalt. Er hilft bei der Orientierung.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">Was der Agent kann</h2>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>Gerichtsschreiben in einfache Sprache erklären</li>
              <li>Fristen erkennen und dokumentieren</li>
              <li>Anträge und Briefe formulieren (Entwürfe)</li>
              <li>Allgemeine Fragen zu Verfahrensabläufen beantworten</li>
              <li>Co-Parenting-Nachrichten deeskalierend umformulieren</li>
            </ul>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">Was der Agent nicht kann</h2>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>Rechtsberatung im Sinne des Rechtsanwaltsordnung (RAO) erteilen</li>
              <li>Verbindliche rechtliche Einschätzungen abgeben</li>
              <li>Den Anwalt ersetzen — insbesondere vor Gericht</li>
              <li>Garantieren, dass alle Antworten fehlerfrei sind</li>
            </ul>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">Empfehlung</h2>
            <p className="mt-2">
              Konsultieren Sie bei wichtigen Entscheidungen immer eine:n qualifizierte:n Rechtsanwält:in. Der
              Agent basiert auf kuratierten Inhalten (RAG) und kann Fehler enthalten.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
