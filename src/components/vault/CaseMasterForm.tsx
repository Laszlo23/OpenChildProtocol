import { Heart, FileText } from "lucide-react";
import { BUNDESLAENDER, type CaseMasterFormState } from "@/lib/case-master";

interface CaseMasterFormProps {
  value: CaseMasterFormState;
  onChange: (value: CaseMasterFormState) => void;
  onSubmit: () => void;
  submitting?: boolean;
  submitLabel?: string;
  showTitle?: boolean;
}

export function CaseMasterForm({
  value,
  onChange,
  onSubmit,
  submitting,
  submitLabel = "Fall anlegen",
  showTitle = true,
}: CaseMasterFormProps) {
  function set<K extends keyof CaseMasterFormState>(key: K, v: CaseMasterFormState[K]) {
    onChange({ ...value, [key]: v });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="rounded-xl border border-accent/25 bg-accent/5 p-4 text-sm text-foreground/85">
        <p className="flex items-center gap-2 font-medium">
          <Heart className="h-4 w-4 text-accent" aria-hidden />
          Einmal ausfüllen — für alle Gerichtsschreiben
        </p>
        <p className="mt-2 text-muted-foreground">
          Name des Kindes, Ihre Daten und das Aktenzeichen werden automatisch in Briefe, Rekurse und Stellungnahmen übernommen. Sie beschreiben nur noch die Situation — der Rest folgt österreichischem Standard, kindgerecht und sachlich.
        </p>
      </div>

      {showTitle && (
        <section className="space-y-3">
          <h3 className="font-serif text-lg">Fallbezeichnung</h3>
          <input
            required
            value={value.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="z. B. Obsorge Max M. — Wien"
            className="w-full rounded-xl border border-border px-4 py-3 text-sm"
          />
        </section>
      )}

      <section className="space-y-3">
        <h3 className="flex items-center gap-2 font-serif text-lg">
          <Heart className="h-4 w-4 text-accent" aria-hidden />
          Das Kind
        </h3>
        <input
          required
          value={value.childFullName}
          onChange={(e) => set("childFullName", e.target.value)}
          placeholder="Vollständiger Name des Kindes"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
        <input
          required
          type="date"
          value={value.childBirthDate}
          onChange={(e) => set("childBirthDate", e.target.value)}
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
      </section>

      <section className="space-y-3">
        <h3 className="font-serif text-lg">Verantwortliche Person</h3>
        <p className="text-xs text-muted-foreground">Elternteil oder Person, die den Fall führt — erscheint auf allen Schreiben.</p>
        <input
          required
          value={value.guardianFullName}
          onChange={(e) => set("guardianFullName", e.target.value)}
          placeholder="Ihr vollständiger Name"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
        <input
          value={value.guardianAddress}
          onChange={(e) => set("guardianAddress", e.target.value)}
          placeholder="Straße und Hausnummer"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={value.guardianPostalCode}
            onChange={(e) => set("guardianPostalCode", e.target.value)}
            placeholder="PLZ"
            className="rounded-xl border border-border px-4 py-3 text-sm"
          />
          <input
            value={value.guardianCity}
            onChange={(e) => set("guardianCity", e.target.value)}
            placeholder="Ort"
            className="rounded-xl border border-border px-4 py-3 text-sm"
          />
        </div>
        <input
          value={value.guardianPhone}
          onChange={(e) => set("guardianPhone", e.target.value)}
          placeholder="Telefon (optional)"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
      </section>

      <section className="space-y-3">
        <h3 className="flex items-center gap-2 font-serif text-lg">
          <FileText className="h-4 w-4" aria-hidden />
          Verfahren
        </h3>
        <input
          value={value.caseNumber}
          onChange={(e) => set("caseNumber", e.target.value)}
          placeholder="Aktenzeichen (z. B. 123 C 45/24w — bleibt meist gleich)"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
        <input
          value={value.courtName}
          onChange={(e) => set("courtName", e.target.value)}
          placeholder="Gericht (z. B. Bezirksgericht Wien-Innere Stadt)"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
        <input
          value={value.courtAddress}
          onChange={(e) => set("courtAddress", e.target.value)}
          placeholder="Adresse des Gerichts (optional)"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
        <select
          value={value.region ?? "Wien"}
          onChange={(e) => set("region", e.target.value)}
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        >
          {BUNDESLAENDER.map((bl) => (
            <option key={bl} value={bl}>{bl}</option>
          ))}
        </select>
      </section>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-foreground py-3 text-sm font-medium text-background disabled:opacity-50"
      >
        {submitting ? "Wird gespeichert…" : submitLabel}
      </button>
    </form>
  );
}
