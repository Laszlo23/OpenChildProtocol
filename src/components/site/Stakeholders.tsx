import { Baby, Building2, Gavel, HeartHandshake, Scale, Stethoscope } from "lucide-react";

const stakeholders = [
  {
    icon: HeartHandshake,
    role: "Eltern & Pflegeeltern",
    benefits: ["Dokumente sicher archivieren", "Gerichtsschreiben verstehen", "Strukturierte Kommunikation"],
  },
  {
    icon: Building2,
    role: "Jugendämter & Behörden",
    benefits: ["Weniger E-Mail-Chaos", "Strukturierte Akten", "Automatische Fristen"],
  },
  {
    icon: Scale,
    role: "Anwält:innen",
    benefits: ["Vollständige Fallhistorie", "Verifizierte Dokumente", "Schnellere Akteneinsicht"],
  },
  {
    icon: Stethoscope,
    role: "Psycholog:innen",
    benefits: ["Gesprächsnotizen strukturiert", "Kindertagebuch einsehen", "Gutachten sicher teilen"],
  },
  {
    icon: Gavel,
    role: "Gerichte",
    benefits: ["Nachvollziehbare Verläufe", "Blockchain-Nachweis", "Digitale Signatur-ready"],
  },
  {
    icon: Baby,
    role: "Kinder",
    benefits: ["Positives Tagebuch", "Kindgerechte Ansicht", "Wohl im Mittelpunkt"],
  },
];

export function Stakeholders() {
  return (
    <section id="stakeholders" className="border-y border-border bg-secondary/30 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="max-w-3xl">
          <p className="eyebrow text-muted-foreground">Für alle Beteiligten</p>
          <h2 className="display mt-4 text-[clamp(2rem,5vw,4rem)] text-foreground">
            Eine Plattform. Viele Perspektiven.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/75">
            Nicht „Jugendamt gegen Eltern" — sondern digitale Brücke für alle, die an fairen Familienverfahren mitwirken.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stakeholders.map((s) => (
            <article
              key={s.role}
              className="flex flex-col rounded-2xl border border-border bg-background p-8"
            >
              <s.icon className="h-6 w-6 text-accent" strokeWidth={1.6} />
              <h3 className="mt-4 font-serif text-xl text-foreground">{s.role}</h3>
              <ul className="mt-4 space-y-2">
                {s.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-foreground/70">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                    {b}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
