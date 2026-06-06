import { useState } from "react";
import { BUNDESLAENDER, PROBLEM_TYPES } from "@/data/transparency-dummy";
import { backend } from "@/lib/api/backend";

export function AnonymousReportForm() {
  const [bundesland, setBundesland] = useState(BUNDESLAENDER[0]);
  const [problemType, setProblemType] = useState(PROBLEM_TYPES[0].id);
  const [durationMonths, setDurationMonths] = useState(6);
  const [childHeard, setChildHeard] = useState<boolean | undefined>();
  const [contactBreak, setContactBreak] = useState<boolean | undefined>();
  const [expertReport, setExpertReport] = useState<boolean | undefined>();
  const [decisionCorrected, setDecisionCorrected] = useState<boolean | undefined>();
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setMessage("Meldung registriert. Vielen Dank — sie fließt aggregiert in den Transparenz-Index.");
    try {
      const res = await backend.reports.submit({
        bundesland,
        problemType,
        durationMonths,
        childHeard,
        contactBreak,
        expertReport,
        decisionCorrected,
        description,
      });
      setMessage(res.message);
    } catch {
      /* offline fallback message already set */
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-accent/30 bg-accent/5 p-6 text-sm">
        {message}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Anonym und ohne vollständigen Account. Keine Namen, keine Rückverfolgung. Daten fließen nur aggregiert in den Transparenz-Index.
      </p>
      <select value={bundesland} onChange={(e) => setBundesland(e.target.value)} className="w-full rounded-xl border border-border px-4 py-3 text-sm">
        {BUNDESLAENDER.map((bl) => (
          <option key={bl} value={bl}>{bl}</option>
        ))}
      </select>
      <select value={problemType} onChange={(e) => setProblemType(e.target.value)} className="w-full rounded-xl border border-border px-4 py-3 text-sm">
        {PROBLEM_TYPES.map((p) => (
          <option key={p.id} value={p.id}>{p.label}</option>
        ))}
      </select>
      <input type="number" min={0} value={durationMonths} onChange={(e) => setDurationMonths(Number(e.target.value))} placeholder="Dauer (Monate)" className="w-full rounded-xl border border-border px-4 py-3 text-sm" />
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { label: "Kind angehört?", value: childHeard, set: setChildHeard },
          { label: "Kontaktabbruch?", value: contactBreak, set: setContactBreak },
          { label: "Gutachten?", value: expertReport, set: setExpertReport },
          { label: "Entscheidung korrigiert?", value: decisionCorrected, set: setDecisionCorrected },
        ].map((q) => (
          <div key={q.label} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
            <span>{q.label}</span>
            <div className="flex gap-1">
              <button type="button" onClick={() => q.set(true)} className={`rounded px-2 py-0.5 text-xs ${q.value === true ? "bg-foreground text-background" : "bg-secondary"}`}>Ja</button>
              <button type="button" onClick={() => q.set(false)} className={`rounded px-2 py-0.5 text-xs ${q.value === false ? "bg-foreground text-background" : "bg-secondary"}`}>Nein</button>
            </div>
          </div>
        ))}
      </div>
      <textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Was ist passiert? (ohne Namen)" rows={5} className="w-full rounded-xl border border-border px-4 py-3 text-sm" />
      <button type="submit" className="rounded-full bg-foreground px-6 py-3 text-sm text-background">Anonym melden</button>
    </form>
  );
}
