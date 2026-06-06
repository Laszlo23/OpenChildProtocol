import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/impressum")({
  head: () => ({
    meta: [{ title: "Impressum — KinderStimme Austria" }],
  }),
  component: ImpressumPage,
});

function ImpressumPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Zurück
        </Link>
        <h1 className="display mt-8 text-4xl">Impressum</h1>
        <div className="mt-10 space-y-6 text-sm leading-relaxed text-foreground/80">
          <section>
            <h2 className="font-serif text-xl text-foreground">Angaben gemäß § 5 ECG</h2>
            <p className="mt-2">
              KinderStimme Austria
              <br />
              Gemeinnützige Initiative
              <br />
              Wien, Österreich
              <br />
              E-Mail: kontakt@kinderstimme.at
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">Haftungsausschluss</h2>
            <p className="mt-2">
              Die Inhalte dieser Plattform dienen der Orientierung und ersetzen keine Rechtsberatung. Der
              KI-Familienagent ist kein Anwalt und erteilt keine Rechtsauskünfte im Sinne des RAO.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">Open Child Protection Protocol</h2>
            <p className="mt-2">
              Kernkomponenten der Plattform werden als Open-Source-Infrastruktur (OCPP) veröffentlicht, um
              Kinderschutz digital souverän zu ermöglichen.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
