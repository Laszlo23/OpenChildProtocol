import {
  Sparkles,
  FolderLock,
  MessageSquare,
  BarChart3,
  Heart,
  Scale,
  Shield,
  Users,
} from "lucide-react";

const pillars = [
  {
    icon: Sparkles,
    title: "KI-Familienagent",
    tagline: "Der Herzschlag der Plattform",
    desc: "Gerichtsschreiben in einfache Sprache übersetzen, Fristen erkennen, Anträge formulieren, Rekurse vorbereiten und Fragen zu Rechten beantworten — Orientierung, kein Anwaltsersatz.",
    subs: ["Fristen-Erkennung", "Anträge & Rekurse", "Co-Parenting Coach", "Mediationsmodus"],
  },
  {
    icon: FolderLock,
    title: "Evidence Vault",
    tagline: "Blockchain + IPFS, privacy-first",
    desc: "Verschlüsselte Speicherung auf IPFS mit Hash-Anker auf Base. KI erkennt personenbezogene Daten vor dem Upload — ein Klick schwärzt Namen und Adressen.",
    subs: ["PII-Schwärzung", "IPFS Ciphertext", "Hash auf Base L2", "Vertrauens-Score"],
  },
  {
    icon: MessageSquare,
    title: "Zusammenarbeit",
    tagline: "Familienboard & Kindertagebuch",
    desc: "Zentrale Kommunikation für alle Beteiligten. Positive Ereignisse im Kindertagebuch — das Kind steht wieder im Mittelpunkt, nicht der Konflikt.",
    subs: ["Familienboard", "Kindertagebuch", "Timeline", "Co-Parenting Assistent"],
  },
  {
    icon: BarChart3,
    title: "Transparenz",
    tagline: "Daten statt Vermutungen",
    desc: "Anonymisierte Statistiken, Story Hub und Wissensdatenbank. Muster-Erkennung mit Zustimmung — für Journalist:innen, Forschende und Systemverbesserung.",
    subs: ["Transparenz-Dashboard", "Wissensdatenbank", "Story Hub", "Muster-Erkennung"],
  },
];

const extras = [
  { icon: Scale, label: "Behördenportal", desc: "Strukturierte Akten für Jugendämter und Gerichte" },
  { icon: Shield, label: "Community Funding", desc: "ETH, BTC, Base, USDC — transparent on-chain" },
  { icon: Users, label: "Open Child Protection Protocol", desc: "Open-Source-Infrastruktur für AT, DE, CH" },
  { icon: Heart, label: "Kind im Mittelpunkt", desc: "Jede Funktion dient dem Wohl des Kindes" },
];

export function Features() {
  return (
    <section id="features" className="bg-background py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow text-muted-foreground">Die Plattform</p>
            <h2 className="display mt-4 text-[clamp(2rem,5vw,4rem)] text-foreground">
              Vier Säulen für faire Familienverfahren.
            </h2>
          </div>
          <p className="max-w-sm text-base text-muted-foreground">
            KI, Beweissicherung, Zusammenarbeit und Transparenz — verbunden in einer privacy-first Plattform.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-2xl bg-border md:grid-cols-2">
          {pillars.map((p, i) => (
            <article
              key={p.title}
              className="group relative flex flex-col gap-5 bg-background p-8 transition hover:bg-secondary/50 md:p-10"
            >
              <div className="flex items-center gap-4">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-background">
                  <p.icon className="h-5 w-5" strokeWidth={1.6} />
                </span>
                <span className="font-serif text-sm tabular-nums text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="text-xs font-medium uppercase tracking-wider text-accent">{p.tagline}</p>
              <h3 className="font-serif text-2xl text-foreground md:text-3xl">{p.title}</h3>
              <p className="max-w-md text-[15px] leading-relaxed text-foreground/70">{p.desc}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {p.subs.map((s) => (
                  <li
                    key={s}
                    className="rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs text-foreground/70"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {extras.map((e) => (
            <div key={e.label} className="rounded-xl border border-border bg-secondary/20 p-6">
              <e.icon className="h-5 w-5 text-accent" strokeWidth={1.6} />
              <h4 className="mt-3 font-serif text-lg text-foreground">{e.label}</h4>
              <p className="mt-1 text-sm text-muted-foreground">{e.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
