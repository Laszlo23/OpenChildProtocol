import { Link } from "@tanstack/react-router";
import heroImg from "@/assets/hero-hands.svg";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background pt-32 pb-20 md:pt-40 md:pb-28">
      <div className="pointer-events-none absolute -top-32 -right-32 h-[520px] w-[520px] rounded-full bg-accent/10 blur-3xl" aria-hidden />
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 md:grid-cols-12 md:gap-10 md:px-10">
        <div className="md:col-span-7 md:pr-6">
          <p className="eyebrow text-muted-foreground">
            <span className="mr-2 inline-block h-px w-8 translate-y-[-4px] bg-foreground/40 align-middle" />
            KinderStimme Austria
          </p>
          <h1 className="display mt-6 text-[clamp(2.75rem,7vw,5.75rem)] text-foreground">
            Der digitale Begleiter
            <br />
            <span className="italic text-foreground/90">für Familienverfahren.</span>
          </h1>
          <p className="mt-6 text-lg font-medium tracking-wide text-accent md:text-xl">
            Dokumentieren. Verstehen. Kommunizieren. Zusammenarbeiten.
          </p>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/75 md:text-xl">
            Digitale Infrastruktur für Kinderschutz, Transparenz und Zusammenarbeit — für Eltern, Pflegeeltern, Behörden, Anwält:innen, Psycholog:innen und Gerichte.
          </p>
          <p className="mt-4 text-base text-muted-foreground">
            Wir bauen die Brücke zwischen Familien, Behörden und Kindern.
          </p>

          <div id="start" className="mt-10 flex flex-wrap items-center gap-3">
            <Link to="/hilfe" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-medium text-accent-foreground transition hover:bg-accent/90">
              Hilfe & Anlaufstellen
              <span aria-hidden>→</span>
            </Link>
            <a href="#waitlist" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-sm font-medium text-background transition hover:bg-foreground/90">
              Early Access
              <span aria-hidden>→</span>
            </a>
            <a href="#features" className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-transparent px-6 py-3.5 text-sm font-medium text-foreground transition hover:bg-foreground/5">
              Plattform entdecken
            </a>
            <a href="#stakeholders" className="inline-flex items-center gap-2 px-2 py-3.5 text-sm font-medium text-foreground underline-offset-4 hover:underline">
              Für wen?
            </a>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              Ende-zu-Ende verschlüsselt
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              IPFS + Blockchain-Nachweis
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              DSGVO-konform
            </div>
          </div>
        </div>

        <div className="md:col-span-5">
          <figure className="relative">
            <div className="absolute -inset-3 -z-10 rounded-[2rem] bg-foreground/5" aria-hidden />
            <img
              src={heroImg}
              alt="Eine erwachsene Hand hält die Hand eines Kindes vor einem warm beleuchteten Fenster."
              width={800}
              height={1000}
              className="aspect-[4/5] w-full rounded-[1.75rem] object-cover shadow-[0_30px_80px_-30px_oklch(0.2_0.04_255_/_0.45)]"
            />
            <figcaption className="mt-5 max-w-sm font-serif text-base italic leading-snug text-foreground/70">
              „Nicht gegen Institutionen. Für Kinder."
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
