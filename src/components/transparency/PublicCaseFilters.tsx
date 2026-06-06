import { BUNDESLAENDER, CASE_TOPICS } from "@/data/transparency-dummy";

export interface PublicCaseFiltersState {
  bundesland?: string;
  topic?: string;
  childHeard?: string;
  decisionChanged?: string;
  status?: string;
}

interface PublicCaseFiltersProps {
  filters: PublicCaseFiltersState;
  onChange: (filters: PublicCaseFiltersState) => void;
}

export function PublicCaseFilters({ filters, onChange }: PublicCaseFiltersProps) {
  return (
    <div className="grid gap-4 rounded-xl border border-border bg-secondary/20 p-4 sm:grid-cols-2 lg:grid-cols-5">
      <select
        value={filters.bundesland ?? ""}
        onChange={(e) => onChange({ ...filters, bundesland: e.target.value || undefined })}
        className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
      >
        <option value="">Alle Bundesländer</option>
        {BUNDESLAENDER.map((bl) => (
          <option key={bl} value={bl}>{bl}</option>
        ))}
      </select>
      <select
        value={filters.topic ?? ""}
        onChange={(e) => onChange({ ...filters, topic: e.target.value || undefined })}
        className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
      >
        <option value="">Alle Themen</option>
        {CASE_TOPICS.map((t) => (
          <option key={t.id} value={t.id}>{t.label}</option>
        ))}
      </select>
      <select
        value={filters.childHeard ?? ""}
        onChange={(e) => onChange({ ...filters, childHeard: e.target.value || undefined })}
        className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
      >
        <option value="">Kind angehört?</option>
        <option value="true">Ja</option>
        <option value="false">Nein</option>
      </select>
      <select
        value={filters.decisionChanged ?? ""}
        onChange={(e) => onChange({ ...filters, decisionChanged: e.target.value || undefined })}
        className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
      >
        <option value="">Entscheidung geändert?</option>
        <option value="true">Ja</option>
        <option value="false">Nein</option>
      </select>
      <select
        value={filters.status ?? ""}
        onChange={(e) => onChange({ ...filters, status: e.target.value || undefined })}
        className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
      >
        <option value="">Alle Status</option>
        <option value="laufend">Laufend</option>
        <option value="abgeschlossen">Abgeschlossen</option>
        <option value="entscheidung_geaendert">Entscheidung geändert</option>
      </select>
    </div>
  );
}
