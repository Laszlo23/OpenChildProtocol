export interface TransparencyKpi {
  key: string;
  label: string;
  value?: number | string;
  format?: "percent" | "days" | "months" | "number";
}

interface TransparencyIndexGridProps {
  kpis: TransparencyKpi[];
  hasEnoughData: boolean;
  kAnonymity: number;
}

function formatValue(kpi: TransparencyKpi): string {
  if (kpi.value === undefined || kpi.value === null) return "—";
  if (kpi.format === "percent") return `${Math.round(Number(kpi.value) * 100)} %`;
  if (kpi.format === "days") return `Ø ${kpi.value} Tage`;
  if (kpi.format === "months") return `Ø ${kpi.value} Mon.`;
  return String(kpi.value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function TransparencyIndexGrid({ kpis, hasEnoughData, kAnonymity }: TransparencyIndexGridProps) {
  return (
    <div>
      {!hasEnoughData && (
        <p className="mb-6 rounded-xl border border-border bg-secondary/30 p-4 text-sm text-muted-foreground">
          Werte werden erst angezeigt, wenn mindestens {kAnonymity} ähnliche Fälle vorhanden sind (k-Anonymität).
          Keine Namen, keine Richter, keine konkreten Behörden.
        </p>
      )}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border md:grid-cols-3">
        {kpis.map((kpi) => (
          <div key={kpi.key} className="bg-background p-6 md:p-8">
            <dt className="font-serif text-[clamp(1.5rem,3vw,2.5rem)] leading-none text-foreground">
              {hasEnoughData ? formatValue(kpi) : "—"}
            </dt>
            <dd className="mt-2 text-sm text-muted-foreground">{kpi.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function buildKpis(data: {
  casesDocumented?: number;
  avgDurationMonths?: number;
  contactBreakRate?: number;
  childHeardRate?: number;
  expertReportRate?: number;
  decisionChangedRate?: number;
  appealSuccessRate?: number;
  avgDaysToFirstHearing?: number;
  avgDaysToFirstContact?: number;
}): TransparencyKpi[] {
  return [
    { key: "cases", label: "Dokumentierte Fälle", value: data.casesDocumented, format: "number" },
    { key: "duration", label: "Verfahrensdauer", value: data.avgDurationMonths, format: "months" },
    { key: "contactBreak", label: "Kontaktabbruch", value: data.contactBreakRate, format: "percent" },
    { key: "childHeard", label: "Kind persönlich angehört", value: data.childHeardRate, format: "percent" },
    { key: "expertReport", label: "Gutachten vorhanden", value: data.expertReportRate, format: "percent" },
    { key: "decisionChanged", label: "Entscheidung geändert", value: data.decisionChangedRate, format: "percent" },
    { key: "appeal", label: "Rekurs erfolgreich", value: data.appealSuccessRate, format: "percent" },
    { key: "firstHearing", label: "Bis erste Anhörung", value: data.avgDaysToFirstHearing, format: "days" },
    { key: "firstContact", label: "Bis erster Kontakttermin", value: data.avgDaysToFirstContact, format: "days" },
  ];
}
