import { BUNDESLAENDER } from "@/data/transparency-dummy";

export interface ProcedureCheckAnswers {
  bundesland: string;
  childHeard: boolean;
  bothParentsHeard: boolean;
  expertReport: boolean;
  bothSidesDocs: boolean;
  documentedViolence: boolean;
  contactBreakMonths: number;
  decisionChanged: boolean;
  openDeadlines: boolean;
  legalRepresentation: boolean;
}

interface ProcedureCheckWizardProps {
  step: number;
  answers: ProcedureCheckAnswers;
  onChange: (answers: ProcedureCheckAnswers) => void;
  onNext: () => void;
  onBack: () => void;
}

const STEPS = [
  { key: "childHeard", label: "Wurde das Kind persönlich angehört?", type: "bool" },
  { key: "bothParentsHeard", label: "Wurden beide Eltern angehört?", type: "bool" },
  { key: "expertReport", label: "Gibt es ein Gutachten?", type: "bool" },
  { key: "bothSidesDocs", label: "Wurden Dokumente beider Seiten berücksichtigt?", type: "bool" },
  { key: "documentedViolence", label: "Gab es dokumentierte Gewalt?", type: "bool" },
  { key: "contactBreakMonths", label: "Wie lange besteht Kontaktabbruch? (Monate)", type: "number" },
  { key: "decisionChanged", label: "Wurde eine Entscheidung später geändert?", type: "bool" },
  { key: "openDeadlines", label: "Gibt es offene Fristen?", type: "bool" },
  { key: "legalRepresentation", label: "Gibt es eine Rechtsvertretung?", type: "bool" },
  { key: "bundesland", label: "Bundesland", type: "select" },
] as const;

export function ProcedureCheckWizard({ step, answers, onChange, onNext, onBack }: ProcedureCheckWizardProps) {
  const current = STEPS[step];
  const progress = ((step + 1) / STEPS.length) * 100;

  function setValue(key: string, value: boolean | number | string) {
    onChange({ ...answers, [key]: value });
  }

  return (
    <div className="rounded-2xl border border-border bg-background p-8">
      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full bg-accent transition-all" style={{ width: `${progress}%` }} />
      </div>
      <p className="text-xs text-muted-foreground">
        Schritt {step + 1} von {STEPS.length}
      </p>
      <h2 className="mt-2 font-serif text-2xl text-foreground">{current.label}</h2>

      <div className="mt-8">
        {current.type === "bool" && (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setValue(current.key, true)}
              className={`rounded-full px-6 py-3 text-sm ${answers[current.key as keyof ProcedureCheckAnswers] === true ? "bg-foreground text-background" : "border border-border"}`}
            >
              Ja
            </button>
            <button
              type="button"
              onClick={() => setValue(current.key, false)}
              className={`rounded-full px-6 py-3 text-sm ${answers[current.key as keyof ProcedureCheckAnswers] === false ? "bg-foreground text-background" : "border border-border"}`}
            >
              Nein
            </button>
          </div>
        )}
        {current.type === "number" && (
          <input
            type="number"
            min={0}
            value={answers.contactBreakMonths}
            onChange={(e) => setValue("contactBreakMonths", Number(e.target.value))}
            className="w-full max-w-xs rounded-xl border border-border px-4 py-3 text-sm"
          />
        )}
        {current.type === "select" && (
          <select
            value={answers.bundesland}
            onChange={(e) => setValue("bundesland", e.target.value)}
            className="w-full max-w-xs rounded-xl border border-border px-4 py-3 text-sm"
          >
            {BUNDESLAENDER.map((bl) => (
              <option key={bl} value={bl}>{bl}</option>
            ))}
          </select>
        )}
      </div>

      <div className="mt-10 flex justify-between">
        <button type="button" onClick={onBack} disabled={step === 0} className="text-sm text-muted-foreground disabled:opacity-40">
          Zurück
        </button>
        <button type="button" onClick={onNext} className="rounded-full bg-foreground px-6 py-2.5 text-sm text-background">
          {step === STEPS.length - 1 ? "Ergebnis anzeigen" : "Weiter"}
        </button>
      </div>
    </div>
  );
}

export { STEPS };
