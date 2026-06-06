import { Link } from "@tanstack/react-router";
import { Pencil, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBirthDateDe, formatLetterHeader, isMasterComplete, type CaseMasterFormState } from "@/lib/case-master";

interface CaseStammdatenCardProps {
  data: CaseMasterFormState & { caseId?: string; complete?: boolean };
  onEdit?: () => void;
}

export function CaseStammdatenCard({ data, onEdit }: CaseStammdatenCardProps) {
  const complete = data.complete ?? isMasterComplete(data);

  return (
    <Card className="border-accent/20 shadow-none">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div>
          <CardTitle className="font-serif text-lg font-normal">Fall-Stammdaten</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">Für alle Gerichts- und Behördenschreiben</p>
        </div>
        {complete ? (
          <CheckCircle2 className="h-5 w-5 text-accent" aria-label="Vollständig" />
        ) : (
          <AlertCircle className="h-5 w-5 text-muted-foreground" aria-label="Unvollständig" />
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Kind</dt>
            <dd className="font-medium">{data.childFullName || "—"}</dd>
            {data.childBirthDate && (
              <dd className="text-xs text-muted-foreground">geb. {formatBirthDateDe(data.childBirthDate)}</dd>
            )}
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Verantwortlich</dt>
            <dd className="font-medium">{data.guardianFullName || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Aktenzeichen</dt>
            <dd>{data.caseNumber || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Gericht</dt>
            <dd>{data.courtName || "—"}</dd>
          </div>
        </dl>

        {complete && (
          <pre className="max-h-40 overflow-auto rounded-lg border border-border bg-secondary/20 p-3 text-xs whitespace-pre-wrap">
            {formatLetterHeader(data, data.title)}
          </pre>
        )}

        <div className="flex flex-wrap gap-3">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1 text-sm underline underline-offset-4"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden />
              Stammdaten bearbeiten
            </button>
          )}
          <Link to="/app/agent" className="text-sm text-accent underline underline-offset-4">
            Schreiben mit Agent erstellen →
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
