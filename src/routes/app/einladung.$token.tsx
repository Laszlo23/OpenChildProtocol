import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Heart, UserCheck } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { backend } from "@/lib/api/backend";
import { localGetInvite, localAcceptInvite } from "@/lib/local-auth";

export const Route = createFileRoute("/app/einladung/$token")({
  component: AcceptInvitePage,
});

function AcceptInvitePage() {
  const { token } = Route.useParams();
  const { user, login, setActiveCaseId } = useApp();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<{
    valid: boolean;
    email: string;
    displayName: string;
    role: string;
    caseTitle: string;
    personalMessage?: string;
  } | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    backend.cases
      .getInvite(token)
      .then((p) => {
        setPreview(p);
        if (p.valid && p.email) setEmail(p.email);
        if (p.valid && p.displayName) setName(p.displayName);
      })
      .catch(() => {
        const local = localGetInvite(token);
        if (local) {
          setPreview({
            valid: true,
            email: local.email,
            displayName: local.displayName,
            role: local.role,
            caseTitle: "Geteilter Fall",
            personalMessage: local.message,
          });
          setEmail(local.email);
          setName(local.displayName);
        } else {
          setPreview({ valid: false, email: "", displayName: "", role: "", caseTitle: "" });
        }
      });
  }, [token]);

  async function handleAccept(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      let currentUser = user;
      if (!currentUser) {
        await login(email, name);
        const stored = localStorage.getItem("ks_user");
        currentUser = stored ? JSON.parse(stored) : null;
      }
      if (!currentUser) throw new Error("Anmeldung fehlgeschlagen");

      if (currentUser.localOnly) {
        const result = localAcceptInvite(token, {
          id: currentUser.id,
          email: currentUser.email,
          displayName: currentUser.displayName,
          role: currentUser.role,
          localOnly: true,
        });
        if (!result) throw new Error("Einladung ungültig oder E-Mail stimmt nicht überein.");
        setActiveCaseId(result.caseId);
      } else {
        const res = await backend.cases.acceptInvite({
          token,
          userId: currentUser.id,
          email: currentUser.email,
        });
        setActiveCaseId(res.caseId);
      }
      navigate({ to: "/app", replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Zugang konnte nicht aktiviert werden.");
    } finally {
      setLoading(false);
    }
  }

  if (!preview) {
    return <p className="text-muted-foreground">Einladung wird geladen…</p>;
  }

  if (!preview.valid) {
    return (
      <div className="mx-auto max-w-md text-center">
        <h1 className="display text-2xl">Einladung ungültig</h1>
        <p className="mt-2 text-muted-foreground">Der Link ist abgelaufen oder wurde bereits verwendet.</p>
        <Link to="/app/login" className="mt-6 inline-block underline">Zur Anmeldung</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <Heart className="h-8 w-8 text-accent" aria-hidden />
      <h1 className="display mt-4 text-3xl">Einladung annehmen</h1>
      <p className="mt-2 text-muted-foreground">
        Sie wurden eingeladen, den Fall „{preview.caseTitle}" zu unterstützen — als {preview.role}.
      </p>
      {preview.personalMessage && (
        <blockquote className="mt-4 rounded-xl border border-border bg-secondary/20 p-4 text-sm italic">
          „{preview.personalMessage}"
        </blockquote>
      )}

      {user ? (
        <form onSubmit={handleAccept} className="mt-8">
          <p className="text-sm">Angemeldet als <strong>{user.displayName}</strong> ({user.email})</p>
          {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={loading || user.email.toLowerCase() !== preview.email.toLowerCase()}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-3 text-sm text-background disabled:opacity-50"
          >
            <UserCheck className="h-4 w-4" aria-hidden />
            {loading ? "…" : "Zugang aktivieren"}
          </button>
          {user.email.toLowerCase() !== preview.email.toLowerCase() && (
            <p className="mt-2 text-xs text-muted-foreground">
              Bitte melden Sie sich mit {preview.email} an.
            </p>
          )}
        </form>
      ) : (
        <form onSubmit={handleAccept} className="mt-8 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-Mail"
            className="w-full rounded-xl border border-border px-4 py-3 text-sm"
          />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ihr Name"
            className="w-full rounded-xl border border-border px-4 py-3 text-sm"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-3 text-sm text-background disabled:opacity-50"
          >
            <UserCheck className="h-4 w-4" aria-hidden />
            {loading ? "…" : "Anmelden & Zugang aktivieren"}
          </button>
        </form>
      )}
    </div>
  );
}
