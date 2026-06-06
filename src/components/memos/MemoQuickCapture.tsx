import { useState } from "react";
import { PenLine } from "lucide-react";
import {
  MOOD_SCALE,
  type MoodScore,
} from "@/lib/case-memo";

interface MemoQuickCaptureProps {
  onSubmit: (body: string, moodScore: MoodScore | null, occurredAt: string) => Promise<void>;
  disabled?: boolean;
}

export function MemoQuickCapture({ onSubmit, disabled }: MemoQuickCaptureProps) {
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<MoodScore | null>(0);
  const [occurredAt, setOccurredAt] = useState(() => toLocalDatetime(new Date()));
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSaving(true);
    try {
      await onSubmit(body.trim(), mood, new Date(occurredAt).toISOString());
      setBody("");
      setMood(0);
      setOccurredAt(toLocalDatetime(new Date()));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-accent/25 bg-accent/5 p-4 sm:p-5">
      <div className="flex items-center gap-2 text-sm font-medium">
        <PenLine className="h-4 w-4 text-accent" aria-hidden />
        Kurz-Memo — alles Wichtige an einem Ort
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Anruf mit Oma, Stimmung nach Besuch, Beobachtung — ein Satz genügt. Zeitstempel und Hash werden automatisch gesichert.
      </p>

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="z. B. Oma Klaudia Roberts hatte gerade ein Telefonat mit Liam — er klang sehr traurig und nicht wirklich glücklich."
        required
        rows={3}
        disabled={disabled || saving}
        className="mt-4 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm"
      />

      <div className="mt-4">
        <p className="text-xs font-medium text-muted-foreground">Beobachter-Skala — wie geht es dem Kind gerade?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {MOOD_SCALE.map((m) => (
            <button
              key={m.value}
              type="button"
              disabled={disabled || saving}
              onClick={() => setMood(m.value)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
                mood === m.value
                  ? "border-accent bg-accent/15 font-medium text-foreground"
                  : "border-border hover:border-accent/40"
              }`}
              title={m.label}
            >
              <span aria-hidden>{m.emoji}</span>
              {m.short}
            </button>
          ))}
          <button
            type="button"
            disabled={disabled || saving}
            onClick={() => setMood(null)}
            className={`rounded-full border px-3 py-1.5 text-xs ${
              mood === null ? "border-accent bg-accent/15" : "border-border"
            }`}
          >
            Ohne Skala
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-4">
        <label className="text-xs text-muted-foreground">
          Wann war das?
          <input
            type="datetime-local"
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
            disabled={disabled || saving}
            className="mt-1 block rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </label>
        <button
          type="submit"
          disabled={disabled || saving || !body.trim()}
          className="rounded-full bg-foreground px-5 py-2.5 text-sm text-background disabled:opacity-50"
        >
          {saving ? "Wird gesichert…" : "Memo speichern"}
        </button>
      </div>
    </form>
  );
}

function toLocalDatetime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
