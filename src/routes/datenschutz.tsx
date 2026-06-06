import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/datenschutz")({
  head: () => ({
    meta: [
      { title: "Datenschutz — KinderStimme Austria" },
      { name: "description", content: "Datenschutzerklärung der KinderStimme Austria Plattform." },
    ],
  }),
  component: DatenschutzPage,
});

function DatenschutzPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Zurück
        </Link>
        <h1 className="display mt-8 text-4xl">Datenschutzerklärung</h1>
        <div className="prose prose-neutral mt-10 max-w-none space-y-6 text-foreground/80">
          <section>
            <h2 className="font-serif text-xl text-foreground">1. Verantwortlicher</h2>
            <p className="mt-2 text-sm leading-relaxed">
              KinderStimme Austria · Gemeinnützige Initiative · Kontakt: datenschutz@kinderstimme.at
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">2. Grundsätze</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Wir verarbeiten personenbezogene Daten gemäß DSGVO und österreichischem DSG. Dokumente werden
              client-seitig verschlüsselt, bevor sie IPFS erreichen. Der Server speichert nur Metadaten und
              Ciphertext-Hashes — niemals Klartext-Inhalte.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">3. Zero-Knowledge-Verschlüsselung</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Verschlüsselungsschlüssel werden aus Ihrer Passphrase abgeleitet und verlassen Ihr Gerät nicht.
              Wir können Ihre Dokumente nicht entschlüsseln.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">4. IPFS & Blockchain</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Auf IPFS werden ausschließlich verschlüsselte Dateien gespeichert. Auf der Blockchain (Base L2)
              wird nur ein kryptographischer Hash des Ciphertexts verankert — keine Inhalte, keine Namen.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">5. KI-Verarbeitung</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Der KI-Familienagent verarbeitet Inhalte nur mit Ihrer ausdrücklichen Zustimmung. PII-Erkennung
              für Schwärzung kann lokal oder in EU-Rechenzentren mit AVV erfolgen.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-xl text-foreground">6. Ihre Rechte</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch gemäß Art.
              15–21 DSGVO. Beschwerderecht bei der Österreichischen Datenschutzbehörde.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
