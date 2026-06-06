import type { PiiMatch } from "@kinderstimme/crypto";

const TYPE_LABELS: Record<string, string> = {
  name: "Name",
  address: "Adresse",
  email: "E-Mail",
  phone: "Telefon",
  svnr: "SV-Nr.",
  birthdate: "Geburtsdatum",
  case_number: "Aktenzeichen",
  place: "Ort",
};

export function PiiHighlightList({ matches }: { matches: PiiMatch[] }) {
  if (matches.length === 0) {
    return <p className="text-sm text-muted-foreground">Keine personenbezogenen Daten erkannt.</p>;
  }
  return (
    <ul className="space-y-2">
      {matches.map((m, i) => (
        <li key={i} className="flex items-center gap-2 text-sm">
          <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs font-medium text-accent">
            {TYPE_LABELS[m.type] ?? m.type}
          </span>
          <span className="font-mono text-muted-foreground">{m.text}</span>
        </li>
      ))}
    </ul>
  );
}
