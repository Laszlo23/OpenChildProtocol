import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Phone,
  ExternalLink,
  Heart,
  Shield,
  FileText,
  ArrowRight,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { pageMeta } from "@/lib/seo";
import {
  BUNDESLAENDER,
  IMMEDIATE_STEPS,
  NATIONAL_HOTLINES,
  WRONG_OVERSIGHT_GUIDE,
} from "@/data/kjh-austria";

export const Route = createFileRoute("/hilfe")({
  component: HilfePage,
  head: () =>
    pageMeta({
      title: "Hilfe & Anlaufstellen — Kinder- und Jugendhilfe Österreich",
      description:
        "Soforthilfe für Eltern und Kinder: Hotlines, Jugendämter nach Bundesland, wenn die Aufsicht nicht stimmt — und wie Sie schnell Unterstützung finden.",
      path: "/hilfe",
    }),
});

function HilfePage() {
  const [region, setRegion] = useState(BUNDESLAENDER[0].id);
  const selected = BUNDESLAENDER.find((b) => b.id === region) ?? BUNDESLAENDER[0];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 md:px-10 md:pt-36">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Startseite
        </Link>

        <div className="mt-6 rounded-2xl border border-accent/40 bg-accent/10 p-6 md:p-8">
          <div className="flex items-start gap-3">
            <Heart className="mt-1 h-6 w-6 shrink-0 text-accent" aria-hidden />
            <div>
              <h1 className="display text-3xl md:text-4xl">Sie sind nicht allein</h1>
              <p className="mt-3 text-base leading-relaxed text-foreground/85 md:text-lg">
                Wenn Ihr Kind oder Sie als Eltern nicht fair behandelt werden — wenn die behördliche Aufsicht nicht mehr passt — gibt es Anlaufstellen. Diese Seite zeigt Ihnen, was Sie jetzt tun können.
              </p>
            </div>
          </div>
        </div>

        {/* Sofort-Hotlines — large tap targets on mobile */}
        <section className="mt-10" aria-labelledby="hotlines-heading">
          <h2 id="hotlines-heading" className="font-serif text-2xl">
            Sofort anrufen oder schreiben
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Diese Nummern sind österreichweit gültig und kostenlos (außer 112).
          </p>
          <ul className="mt-6 space-y-3">
            {NATIONAL_HOTLINES.map((h) => (
              <li
                key={h.name}
                className="rounded-xl border border-border bg-card p-4 md:p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{h.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{h.role}</p>
                    {h.note && <p className="mt-2 text-sm leading-relaxed">{h.note}</p>}
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {h.phone && (
                      <a
                        href={`tel:${h.phone.replace(/\s/g, "")}`}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background"
                      >
                        <Phone className="h-4 w-4" aria-hidden />
                        {h.phone}
                      </a>
                    )}
                    {h.url && (
                      <a
                        href={h.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden />
                        Website
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 5 Schritte */}
        <section className="mt-14" aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="font-serif text-2xl">
            5 Schritte — wenn alles falsch anfühlt
          </h2>
          <ol className="mt-6 space-y-4">
            {IMMEDIATE_STEPS.map((s) => (
              <li
                key={s.step}
                className="flex gap-4 rounded-xl border border-border p-4 md:p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15 font-serif text-lg text-accent">
                  {s.step}
                </span>
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Falsche Aufsicht */}
        <section className="mt-14 rounded-2xl border border-border bg-secondary/30 p-6 md:p-8" aria-labelledby="oversight-heading">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent" aria-hidden />
            <h2 id="oversight-heading" className="font-serif text-2xl">
              {WRONG_OVERSIGHT_GUIDE.title}
            </h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
            {WRONG_OVERSIGHT_GUIDE.intro}
          </p>
          <ul className="mt-6 space-y-4">
            {WRONG_OVERSIGHT_GUIDE.points.map((p) => (
              <li key={p.title}>
                <p className="font-medium">{p.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Regional */}
        <section className="mt-14" aria-labelledby="region-heading">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-accent" aria-hidden />
            <h2 id="region-heading" className="font-serif text-2xl">
              Kinder- und Jugendhilfe nach Bundesland
            </h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Wählen Sie Ihr Bundesland — Jugendamt und regionale Anlaufstellen.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {BUNDESLAENDER.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setRegion(b.id)}
                className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium transition ${
                  region === b.id
                    ? "bg-foreground text-background"
                    : "border border-border bg-background hover:bg-secondary/50"
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-border p-5 md:p-6">
            <p className="eyebrow text-muted-foreground">{selected.name}</p>
            <p className="mt-2 font-medium">{selected.jugendamt}</p>
            <ul className="mt-4 space-y-3">
              {selected.contacts.map((c) => (
                <li key={c.name} className="text-sm">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-muted-foreground">{c.role}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {c.phone && (
                      <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="text-accent underline-offset-2 hover:underline">
                        {c.phone}
                      </a>
                    )}
                    {c.url && (
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-accent underline-offset-2 hover:underline"
                      >
                        Website <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex gap-2 rounded-lg border border-accent/20 bg-accent/5 p-3 text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
              {selected.localTip}
            </p>
          </div>
        </section>

        {/* Platform CTAs */}
        <section className="mt-14 space-y-4">
          <h2 className="font-serif text-2xl">Mit KinderStimme strukturiert bleiben</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              to="/fall-check"
              className="flex min-h-[4.5rem] items-center justify-between rounded-xl border border-border p-4 transition hover:border-accent/40 hover:bg-accent/5"
            >
              <span>
                <span className="font-medium">Fall-Check</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">Verfahren verstehen</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
            <Link
              to="/app/login"
              className="flex min-h-[4.5rem] items-center justify-between rounded-xl border border-border p-4 transition hover:border-accent/40 hover:bg-accent/5"
            >
              <span>
                <span className="font-medium">Fall dokumentieren</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">Vault, Memos, Board</span>
              </span>
              <FileText className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
            <Link
              to="/forum"
              className="flex min-h-[4.5rem] items-center justify-between rounded-xl border border-border p-4 transition hover:border-accent/40 hover:bg-accent/5"
            >
              <span>
                <span className="font-medium">Elternforum</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">Austausch mit anderen Eltern</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
            <Link
              to="/wissen"
              className="flex min-h-[4.5rem] items-center justify-between rounded-xl border border-border p-4 transition hover:border-accent/40 hover:bg-accent/5"
            >
              <span>
                <span className="font-medium">Wissensdatenbank</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">Obsorge, Verfahren, Rechte</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </div>
        </section>

        <p className="mt-10 text-xs leading-relaxed text-muted-foreground">
          Hinweis: Diese Übersicht ersetzt keine Rechtsberatung. Kontaktdaten können sich ändern — prüfen Sie die offiziellen Websites. Bei akuter Gefahr: 112.
        </p>
      </main>
      <Footer />
    </div>
  );
}
