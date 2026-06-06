import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, LogIn, Sparkles } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { DEMO_EMAIL, DEMO_NAME } from "@/lib/demo-seed";

export const Route = createFileRoute("/app/login")({
  component: LoginPage,
});

function LoginPage() {
  const { login, loginDemo } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Bitte geben Sie Ihre E-Mail ein.");
      return;
    }
    if (!name.trim()) {
      setError("Bitte geben Sie Ihren Namen ein — so sehen Sie und Vertrauenspersonen, wer eingeloggt ist.");
      return;
    }

    setLoading(true);
    try {
      const { localOnly } = await login(email, name);
      if (localOnly) {
        setInfo("Demo-Modus: Backend nicht erreichbar — Ihr Konto wurde lokal gespeichert. Alle Funktionen sind nutzbar.");
      }
      window.location.assign("/app/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Anmeldung fehlgeschlagen. Bitte erneut versuchen.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo() {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      loginDemo();
      setInfo("Demo-Fall geladen: Maria Roberts & Liam — Memos, Schreiben, Fristen und Dokumente sind bereit.");
      window.location.assign("/app/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo konnte nicht geladen werden.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="flex items-center gap-2">
        <Heart className="h-6 w-6 text-accent" aria-hidden />
        <h1 className="display text-3xl">Anmelden</h1>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Für Eltern und eingeladene Vertrauenspersonen (Anwalt, Familie, Freund). Ihr Name erscheint im Familienboard.
      </p>

      <div className="mt-6 rounded-xl border border-accent/30 bg-accent/5 p-5">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
          <div className="flex-1">
            <p className="font-medium">Demo-Fall sofort erkunden</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Vollständiger Beispielfall: Liam Roberts (Obsorge Wien), 10 Memos mit Stimmungsverlauf, Gerichtsschreiben, Vault-Dokumente, Board-Nachrichten und Fristen.
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={handleDemo}
              className="mt-4 w-full rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground disabled:opacity-50"
            >
              {loading ? "Demo wird geladen…" : "Demo starten — Maria & Liam"}
            </button>
            <p className="mt-2 text-xs text-muted-foreground">
              Oder manuell: {DEMO_EMAIL} · {DEMO_NAME}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-xs uppercase tracking-wider text-muted-foreground">oder anmelden</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit(e);
        }}
        className="mt-4 space-y-4"
      >
        <div>
          <label htmlFor="email" className="text-sm font-medium">E-Mail</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ihre@email.at"
            className="mt-1 w-full rounded-xl border border-border px-4 py-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="name" className="text-sm font-medium">Ihr Name</label>
          <input
            id="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Vor- und Nachname"
            className="mt-1 w-full rounded-xl border border-border px-4 py-3 text-sm"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}
        {info && (
          <p className="rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-foreground/80">
            {info}
          </p>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={(e) => void handleSubmit(e)}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-3 text-sm font-medium text-background disabled:opacity-50"
        >
          <LogIn className="h-4 w-4" aria-hidden />
          {loading ? "Wird angemeldet…" : "Zum Dashboard"}
        </button>
      </form>

      <p className="mt-6 text-xs text-muted-foreground">
        Wurden Sie eingeladen? Öffnen Sie den Link aus der Einladungs-E-Mail oder fragen Sie die einladende Person nach dem Zugangslink.
      </p>
    </div>
  );
}
