import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { backend } from "@/lib/api/backend";

const stats = [
  { key: "casesDocumented", label: "dokumentierte Fälle" },
  { key: "regionsCovered", label: "Bundesländer abgedeckt" },
  { key: "avgDurationMonths", label: "durchschnittliche Verfahrensdauer", suffix: " Monate" },
  { key: "appealSuccessRate", label: "erfolgreiche Berufungen", percent: true },
] as const;

export function Transparency() {
  const [data, setData] = useState<{
    casesDocumented: number;
    regionsCovered: number;
    avgDurationMonths: number | null;
    appealSuccessRate: number | null;
    isPreview: boolean;
    kAnonymity: number;
  } | null>(null);

  useEffect(() => {
    backend.analytics.transparency().then(setData).catch(() => {});
  }, []);

  function formatValue(key: (typeof stats)[number]["key"]): string {
    if (!data) return "—";
    if (data.isPreview) return "—";
    const v = data[key];
    if (v === null || v === undefined) return "—";
    if (key === "avgDurationMonths") return `Ø ${v}`;
    if (key === "appealSuccessRate") return `${Math.round((v as number) * 100)} %`;
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  return (
    <section id="transparenz" className="bg-background py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="max-w-3xl">
          <p className="eyebrow text-muted-foreground">Öffentliche Transparenz</p>
          <h2 className="display mt-4 text-[clamp(2rem,5vw,4rem)] text-foreground">
            Daten statt Vermutungen.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/75">
            Anonym, aggregiert, nachvollziehbar — k-Anonymität mit mindestens {data?.kAnonymity ?? 5} Fällen pro Region.
          </p>
        </div>

        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-background p-8 md:p-10">
              <dt className="font-serif text-[clamp(2rem,4vw,3.25rem)] leading-none text-foreground">
                {formatValue(s.key)}
              </dt>
              <dd className="mt-3 text-sm text-muted-foreground">{s.label}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 text-xs text-muted-foreground">
          {data?.isPreview !== false
            ? "Vorschaudaten · Reale Statistiken erscheinen, sobald genügend Fälle anonym beigetragen wurden."
            : "Live-Daten · Aggregiert und anonymisiert."}
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/transparenz" className="rounded-full bg-foreground px-5 py-2.5 text-sm text-background">
            Vollständiger Transparenz-Index
          </Link>
          <Link to="/fall-check" className="rounded-full border border-border px-5 py-2.5 text-sm">
            Fall-Check
          </Link>
          <Link to="/faelle" className="rounded-full border border-border px-5 py-2.5 text-sm">
            Fallbibliothek
          </Link>
        </div>
      </div>
    </section>
  );
}
