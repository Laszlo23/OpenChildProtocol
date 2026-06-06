import { useState } from "react";
import { Camera, Building2, Scale, PenLine } from "lucide-react";
import {
  MEMO_TYPE_LABELS,
  MOOD_SCALE,
  parseWitnesses,
  type MemoCreateInput,
  type MemoType,
  type MoodScore,
} from "@/lib/case-memo";

interface MemoTypeCaptureProps {
  onSubmit: (input: Omit<MemoCreateInput, "caseId" | "authorId" | "authorRole" | "authorName">) => Promise<void>;
  disabled?: boolean;
}

const TYPE_ICONS = {
  general: PenLine,
  photo_proof: Camera,
  official_meeting: Building2,
  judicial_concern: Scale,
} as const;

export function MemoTypeCapture({ onSubmit, disabled }: MemoTypeCaptureProps) {
  const [activeType, setActiveType] = useState<MemoType>("general");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<MoodScore | null>(0);
  const [occurredAt, setOccurredAt] = useState(() => toLocalDatetime(new Date()));
  const [witnessesRaw, setWitnessesRaw] = useState("");
  const [officialWith, setOfficialWith] = useState("");
  const [location, setLocation] = useState("");
  const [judgeName, setJudgeName] = useState("");
  const [contradictsClaim, setContradictsClaim] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSaving(true);
    try {
      await onSubmit({
        body: body.trim(),
        moodScore: activeType === "general" ? mood : activeType === "photo_proof" ? mood : null,
        memoType: activeType,
        witnesses: parseWitnesses(witnessesRaw),
        meta: {
          officialWith: officialWith.trim() || undefined,
          location: location.trim() || undefined,
          judgeName: judgeName.trim() || undefined,
          contradictsClaim: contradictsClaim.trim() || undefined,
          attachmentName: attachmentName.trim() || undefined,
        },
        occurredAt: new Date(occurredAt).toISOString(),
      });
      setBody("");
      setWitnessesRaw("");
      setOfficialWith("");
      setLocation("");
      setJudgeName("");
      setContradictsClaim("");
      setAttachmentName("");
      setMood(0);
      setOccurredAt(toLocalDatetime(new Date()));
    } finally {
      setSaving(false);
    }
  }

  const types: MemoType[] = ["general", "photo_proof", "official_meeting", "judicial_concern"];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {types.map((t) => {
          const Icon = TYPE_ICONS[t];
          const info = MEMO_TYPE_LABELS[t];
          return (
            <button
              key={t}
              type="button"
              disabled={disabled || saving}
              onClick={() => setActiveType(t)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs ${
                activeType === t ? "border-accent bg-accent/15 font-medium" : "border-border hover:border-accent/40"
              }`}
              title={info.desc}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {info.emoji} {info.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="rounded-xl border border-accent/25 bg-accent/5 p-4 sm:p-5">
        <p className="text-sm font-medium">{MEMO_TYPE_LABELS[activeType].desc}</p>

        {activeType === "photo_proof" && (
          <div className="mt-4 space-y-3">
            <label className="block text-xs text-muted-foreground">
              Foto-Dateiname (aus Vault oder Upload)
              <input
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="z. B. Liam_Park_2026-03-14.jpg"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs text-muted-foreground">
              Was behauptet die Gegenseite — und was zeigt das Foto?
              <textarea
                value={contradictsClaim}
                onChange={(e) => setContradictsClaim(e.target.value)}
                placeholder="z. B. Es wird behauptet, Liam sei bei Besuchen unglücklich — Foto zeigt entspanntes Spielen im Park."
                rows={2}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>
        )}

        {activeType === "official_meeting" && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-xs text-muted-foreground">
              Gesprächspartner (Jugendamt, Schule, …)
              <input
                value={officialWith}
                onChange={(e) => setOfficialWith(e.target.value)}
                placeholder="Mag. Huber, MA 10 — Jugendamt Wien"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs text-muted-foreground">
              Ort
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Jugendamt Wien, Gumpendorfer Straße"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>
        )}

        {activeType === "judicial_concern" && (
          <div className="mt-4 space-y-3">
            <label className="block text-xs text-muted-foreground">
              Richter/in (Name, wenn bekannt)
              <input
                value={judgeName}
                onChange={(e) => setJudgeName(e.target.value)}
                placeholder="Mag. … — Bezirksgericht …"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Sachlich dokumentieren: Was wurde entschieden? Warum wirkt es unbegründet? Gibt es ein Muster? Zeugen sind besonders wichtig.
            </p>
          </div>
        )}

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          rows={4}
          disabled={disabled || saving}
          placeholder={placeholderFor(activeType)}
          className="mt-4 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm"
        />

        {(activeType === "general" || activeType === "photo_proof") && (
          <div className="mt-4">
            <p className="text-xs font-medium text-muted-foreground">Stimmung des Kindes (optional)</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {MOOD_SCALE.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  disabled={disabled || saving}
                  onClick={() => setMood(m.value)}
                  className={`rounded-full border px-2.5 py-1 text-xs ${
                    mood === m.value ? "border-accent bg-accent/15" : "border-border"
                  }`}
                >
                  {m.emoji} {m.short}
                </button>
              ))}
            </div>
          </div>
        )}

        <label className="mt-4 block text-xs text-muted-foreground">
          Zeugen (Name, Rolle — kommagetrennt)
          <input
            value={witnessesRaw}
            onChange={(e) => setWitnessesRaw(e.target.value)}
            placeholder={
              activeType === "judicial_concern"
                ? "z. B. Dr. Eva Brunner (Anwältin), Klaudia Roberts (Oma)"
                : "optional"
            }
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </label>

        <div className="mt-4 flex flex-wrap items-end gap-4">
          <label className="text-xs text-muted-foreground">
            Datum & Uhrzeit
            <input
              type="datetime-local"
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
              className="mt-1 block rounded-lg border border-border bg-background px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={disabled || saving || !body.trim()}
            className="rounded-full bg-foreground px-5 py-2.5 text-sm text-background disabled:opacity-50"
          >
            {saving ? "Wird gesichert…" : "Nachweis speichern"}
          </button>
        </div>
      </form>
    </div>
  );
}

function placeholderFor(type: MemoType): string {
  switch (type) {
    case "photo_proof":
      return "Was ist auf dem Foto zu sehen? Wie geht es Liam? Kontext für Gericht und Transparenz.";
    case "official_meeting":
      return "Kurz: Themen, Vereinbarungen, nächste Schritte, Fristen — sachlich, für späteren Beweis.";
    case "judicial_concern":
      return "Was ist im Termin passiert? Welche Entscheidung? Warum erscheint sie unbegründet oder wiederholt benachteiligend?";
    default:
      return "Kurz-Memo — ein Satz genügt. Zeitstempel und Hash werden automatisch gesichert.";
  }
}

function toLocalDatetime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
