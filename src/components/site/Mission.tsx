export function Mission() {
  return (
    <section id="mission" className="border-y border-border bg-secondary/40">
      <div className="mx-auto max-w-5xl px-6 py-24 md:px-10 md:py-32">
        <p className="eyebrow text-accent">Unser Auftrag</p>
        <p className="display mt-6 text-[clamp(1.75rem,3.5vw,3rem)] text-foreground">
          Digitale Infrastruktur für <em className="text-accent not-italic">Kinderschutz</em>, Transparenz und Zusammenarbeit.
        </p>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-foreground/75">
          Das Ziel ist nicht, jemanden zu bekämpfen. Das Ziel ist, dass jede Entscheidung nachvollziehbarer, transparenter und vor allem kindgerechter wird — für alle Beteiligten gleichermaßen.
        </p>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/65">
          Eltern, Pflegeeltern, Behörden, Anwält:innen, Psycholog:innen und Gerichte profitieren von Werkzeugen, die Fakten dokumentieren, Beweise sichern und Kommunikation strukturieren.
        </p>
      </div>
    </section>
  );
}
