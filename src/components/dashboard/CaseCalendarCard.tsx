import { CalendarDays, AlertCircle, Plus } from "lucide-react";
import { de } from "date-fns/locale";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { DashboardDeadline } from "@/lib/dashboard";
import { daysUntil } from "@/lib/dashboard";
import { useState } from "react";
import { saveManualDeadline } from "@/lib/dashboard";

interface CaseCalendarCardProps {
  caseId: string | null;
  deadlines: DashboardDeadline[];
  onDeadlineAdded: () => void;
}

export function CaseCalendarCard({ caseId, deadlines, onDeadlineAdded }: CaseCalendarCardProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState("");
  const [dateStr, setDateStr] = useState("");

  const deadlineDates = deadlines.map((d) => d.date);
  const next = deadlines.find((d) => daysUntil(d.date) >= 0) ?? null;

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!caseId || !label || !dateStr) return;
    saveManualDeadline(caseId, label, new Date(dateStr));
    setLabel("");
    setDateStr("");
    setShowAdd(false);
    onDeadlineAdded();
  }

  return (
    <Card className="shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 font-serif text-lg font-normal">
          <CalendarDays className="h-5 w-5 text-muted-foreground" aria-hidden />
          Termine & Fristen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {next ? (
          <div className="rounded-xl border border-accent/30 bg-accent/5 p-4">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-accent">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden />
              Nächste wichtige Frist
            </p>
            <p className="mt-2 font-serif text-xl">{next.label}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {format(next.date, "EEEE, d. MMMM yyyy", { locale: de })}
              {daysUntil(next.date) === 0
                ? " · Heute"
                : daysUntil(next.date) === 1
                  ? " · Morgen"
                  : ` · in ${daysUntil(next.date)} Tagen`}
            </p>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            Noch keine Frist eingetragen. Fügen Sie Termine hinzu — damit nichts Wichtiges verloren geht.
          </p>
        )}

        <Calendar
          mode="single"
          locale={de}
          modifiers={{ deadline: deadlineDates }}
          modifiersClassNames={{
            deadline: "bg-accent/20 font-semibold text-accent-foreground rounded-md",
          }}
          className="mx-auto rounded-xl border border-border p-2"
        />

        {caseId && (
          <>
            {!showAdd ? (
              <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => setShowAdd(true)}>
                <Plus className="mr-2 h-4 w-4" aria-hidden />
                Frist hinzufügen
              </Button>
            ) : (
              <form onSubmit={handleAdd} className="space-y-2 rounded-xl border border-border p-3">
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="z. B. Rekurs-Frist"
                  required
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <Button type="submit" size="sm">Speichern</Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setShowAdd(false)}>
                    Abbrechen
                  </Button>
                </div>
              </form>
            )}
          </>
        )}

        {deadlines.length > 0 && (
          <ul className="space-y-2 text-sm">
            {deadlines.slice(0, 5).map((d) => (
              <li key={d.id} className="flex justify-between gap-2 text-muted-foreground">
                <span className="truncate">{d.label}</span>
                <span className="shrink-0">{format(d.date, "d.M.yyyy")}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
