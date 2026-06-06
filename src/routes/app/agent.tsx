import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { FileText } from "lucide-react";
import { useApp, isLocalUser } from "@/lib/app-context";
import { backend } from "@/lib/api/backend";
import { localGetCase } from "@/lib/local-auth";
import { AgentDisclaimer } from "@/components/transparency/AgentDisclaimer";
import {
  buildCourtLetterDraft,
  isMasterComplete,
  type CaseMasterData,
} from "@/lib/case-master";
import { COUNTRY_LABELS, detectCountryFromRegion } from "@/lib/legal-knowledge";

export const Route = createFileRoute("/app/agent")({
  component: AgentPage,
  validateSearch: (search: Record<string, unknown>) => ({
    prompt: typeof search.prompt === "string" ? search.prompt : undefined,
  }),
});

const QUICK_ACTIONS: { label: string; mode: string; prompt: string }[] = [
  { label: "Gerichtsschreiben", mode: "court_letter", prompt: "[Beschreiben Sie kurz Ihr Anliegen — Stammdaten werden automatisch eingefügt]" },
  { label: "Brief ans Jugendamt", mode: "letter_youth_office", prompt: "[Was möchten Sie dem Jugendamt mitteilen?]" },
  { label: "Rekurs-Entwurf", mode: "appeal_draft", prompt: "[Gegen welchen Beschluss und warum — sachlich]" },
  { label: "Akteneinsicht", mode: "access_request", prompt: "Ich beantrage Akteneinsicht in obigem Verfahren." },
  { label: "Fristen erkennen", mode: "default", prompt: "Welche Fristen ergeben sich aus folgendem Text?" },
  { label: "Besuchsprotokoll", mode: "visit_protocol", prompt: "Strukturiere folgenden Besuch:" },
  { label: "Co-Parenting", mode: "co_parenting", prompt: "Co-Parenting-Vorschlag für:" },
  { label: "Kindeswohl-Struktur", mode: "child_welfare_structure", prompt: "Kindeswohl-Aspekte:" },
];

type AgentMode =
  | "default"
  | "mediation"
  | "co_parenting"
  | "letter_youth_office"
  | "access_request"
  | "visit_protocol"
  | "appeal_draft"
  | "child_welfare_structure"
  | "meeting_notes"
  | "court_letter";

function AgentPage() {
  const { user, activeCaseId } = useApp();
  const { prompt: initialPrompt } = Route.useSearch();
  const [message, setMessage] = useState(initialPrompt ?? "");
  const [context, setContext] = useState("");
  const [mode, setMode] = useState<AgentMode>("default");
  const [positionA, setPositionA] = useState("");
  const [positionB, setPositionB] = useState("");
  const [reply, setReply] = useState("");
  const [deadlines, setDeadlines] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [master, setMaster] = useState<CaseMasterData | null>(null);

  useEffect(() => {
    if (!user || !activeCaseId) {
      setMaster(null);
      return;
    }
    if (isLocalUser(user)) {
      const c = localGetCase(user.id, activeCaseId);
      if (c?.childFullName && c.childBirthDate && c.guardianFullName) {
        setMaster({
          childFullName: c.childFullName,
          childBirthDate: c.childBirthDate,
          guardianFullName: c.guardianFullName,
          guardianAddress: c.guardianAddress,
          guardianPostalCode: c.guardianPostalCode,
          guardianCity: c.guardianCity,
          guardianPhone: c.guardianPhone,
          caseNumber: c.caseNumber,
          courtName: c.courtName,
          courtAddress: c.courtAddress,
          region: c.region,
        });
      }
      return;
    }
    backend.cases.getMasterData(activeCaseId).then((d) => {
      if (d.complete) {
        setMaster({
          childFullName: d.childFullName,
          childBirthDate: d.childBirthDate,
          guardianFullName: d.guardianFullName,
          guardianAddress: d.guardianAddress,
          guardianPostalCode: d.guardianPostalCode,
          guardianCity: d.guardianCity,
          guardianPhone: d.guardianPhone,
          caseNumber: d.caseNumber,
          courtName: d.courtName,
          courtAddress: d.courtAddress,
          region: d.region,
        });
      }
    }).catch(() => {});
  }, [user, activeCaseId]);

  function applyQuickAction(action: (typeof QUICK_ACTIONS)[number]) {
    setMode(action.mode as AgentMode);
    setMessage(action.prompt);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const countryCode = detectCountryFromRegion(master?.region);
    try {
      const res = await backend.agent.chat({
        message,
        context,
        mode,
        positionA,
        positionB,
        caseMasterData: master ?? undefined,
        countryCode,
      });
      setReply(res.reply);
      setDeadlines(res.deadlines);
    } catch {
      if (master && ["court_letter", "letter_youth_office", "access_request", "appeal_draft"].includes(mode)) {
        setReply(buildCourtLetterDraft(master, mode, message));
      } else {
        setReply(
          `[Rechtsraum: ${COUNTRY_LABELS[countryCode]}]\n\nVerbindung fehlgeschlagen. Bitte Stammdaten im Vault prüfen und erneut versuchen — offline sind nur Gerichtsschreiben-Entwürfe verfügbar.`,
        );
      }
    } finally {
      setLoading(false);
    }
  }

  const masterReady = master && isMasterComplete(master);
  const countryCode = detectCountryFromRegion(master?.region);

  return (
    <div>
      <h1 className="display text-3xl">KI-Familienagent</h1>
      <AgentDisclaimer />

      {masterReady ? (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm">
          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="font-medium">Stammdaten aktiv — {master.childFullName}</p>
            <p className="mt-1 text-muted-foreground">
              Rechtsraum: {COUNTRY_LABELS[countryCode]} · Aktenzeichen und Kind werden in Schreiben automatisch eingefügt.
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          <Link to="/app/vault" className="underline">Stammdaten im Vault</Link> anlegen (Kind, Aktenzeichen, Ihre Adresse) — dann erstellt der Agent fertige Gerichtsschreiben-Entwürfe.
        </p>
      )}

      {!user && (
        <p className="mt-4 text-sm">
          <Link to="/app/login" className="underline">Anmelden</Link> optional — Agent ist auch ohne Login nutzbar.
        </p>
      )}

      <div className="mt-6">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Quick-Actions</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_ACTIONS.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => applyQuickAction(a)}
              className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-secondary/50"
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["default", "co_parenting", "mediation"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full px-4 py-1.5 text-xs ${mode === m ? "bg-foreground text-background" : "border border-border"}`}
          >
            {m === "default" ? "Standard" : m === "co_parenting" ? "Co-Parenting" : "Mediation"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "mediation" && (
          <>
            <textarea
              value={positionA}
              onChange={(e) => setPositionA(e.target.value)}
              placeholder="Position Seite A"
              className="w-full rounded-xl border border-border p-3 text-sm"
              rows={3}
            />
            <textarea
              value={positionB}
              onChange={(e) => setPositionB(e.target.value)}
              placeholder="Position Seite B"
              className="w-full rounded-xl border border-border p-3 text-sm"
              rows={3}
            />
          </>
        )}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={masterReady ? "Beschreiben Sie die Situation — der Brief wird mit Ihren Stammdaten formuliert…" : "Ihre Frage oder Nachricht…"}
          required
          className="w-full rounded-xl border border-border p-3 text-sm"
          rows={4}
        />
        <textarea
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder="Optional: Gerichtsschreiben einfügen für Fristen-Erkennung"
          className="w-full rounded-xl border border-border p-3 text-sm"
          rows={4}
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-foreground px-6 py-2.5 text-sm text-background disabled:opacity-50"
        >
          {loading ? "Formuliert…" : masterReady ? "Schreiben erstellen" : "Fragen"}
        </button>
      </form>

      {reply && (
        <div className="mt-8 rounded-xl border border-border bg-secondary/20 p-6">
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{reply}</pre>
          {deadlines.length > 0 && (
            <p className="mt-4 text-sm text-accent">Erkannte Fristen: {deadlines.join(", ")}</p>
          )}
        </div>
      )}
    </div>
  );
}
