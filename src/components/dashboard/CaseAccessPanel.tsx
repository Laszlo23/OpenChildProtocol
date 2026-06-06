import { useState, useEffect } from "react";
import { UserPlus, Copy, Check, Users, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useApp, isLocalUser } from "@/lib/app-context";
import { backend } from "@/lib/api/backend";
import {
  localInviteMember,
  localListMembers,
  localListInvitesForCase,
} from "@/lib/local-auth";

const SUPPORTER_ROLES = [
  { id: "lawyer", label: "Anwalt / Anwältin" },
  { id: "psychologist", label: "Psychologe / Psychologin" },
  { id: "foster", label: "Pflegeeltern / nahe Familie" },
  { id: "supporter", label: "Vertrauensperson (Freund/in, Familie)" },
] as const;

const ROLE_LABELS: Record<string, string> = Object.fromEntries(
  SUPPORTER_ROLES.map((r) => [r.id, r.label]),
);

interface CaseAccessPanelProps {
  caseId: string | null;
}

export function CaseAccessPanel({ caseId }: CaseAccessPanelProps) {
  const { user } = useApp();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<string>("supporter");
  const [message, setMessage] = useState("");
  const [members, setMembers] = useState<{ userId: string; email: string; displayName: string; role: string }[]>([]);
  const [pending, setPending] = useState<{ id: string; email: string; displayName: string; role: string }[]>([]);
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadAccess() {
    if (!caseId) return;
    if (isLocalUser(user)) {
      setMembers(localListMembers(caseId).filter((m) => m.email || m.displayName));
      setPending(
        localListInvitesForCase(caseId)
          .filter((i) => i.status === "pending")
          .map((i) => ({ id: i.id, email: i.email, displayName: i.displayName, role: i.role })),
      );
      return;
    }
    try {
      const [m, inv] = await Promise.all([
        backend.cases.listMembers(caseId),
        backend.cases.listInvites(caseId),
      ]);
      setMembers(m.members);
      setPending(inv.invites);
    } catch {
      /* backend offline */
    }
  }

  useEffect(() => {
    loadAccess();
  }, [caseId, user]);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!caseId || !user || !email.trim()) return;
    setSubmitting(true);
    setStatus("");
    setInviteLink("");

    try {
      if (isLocalUser(user)) {
        const { inviteLink: link } = localInviteMember(caseId, email, displayName, role, message);
        const full = `${window.location.origin}${link}`;
        setInviteLink(full);
        setStatus(`Einladung erstellt. Senden Sie den Link an ${email.trim()}.`);
        setEmail("");
        setDisplayName("");
        setMessage("");
        await loadAccess();
      } else {
        const res = await backend.cases.invite({
          caseId,
          email: email.trim(),
          displayName: displayName.trim(),
          role,
          invitedBy: user.id,
          personalMessage: message || undefined,
        });
        const full = `${window.location.origin}${res.invitePath}`;
        setInviteLink(full);
        setStatus(res.message);
        setEmail("");
        setDisplayName("");
        setMessage("");
        await loadAccess();
      }
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Einladung fehlgeschlagen.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyLink() {
    if (!inviteLink) return;
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!caseId) {
    return (
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-lg font-normal">
            <Users className="h-5 w-5" aria-hidden />
            Vertrauenspersonen
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Legen Sie zuerst einen Fall an, um Anwalt, Familie oder Freunde einzuladen.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 font-serif text-lg font-normal">
          <Users className="h-5 w-5 text-muted-foreground" aria-hidden />
          Vertrauenspersonen einladen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-sm text-muted-foreground">
          Geben Sie einer echten Person Zugang zu Ihrem Fall-Dashboard — Anwalt, nahe Familie oder Freund. Sie sehen Termine, Dokumente und können Sie unterstützen.
        </p>

        <form onSubmit={handleInvite} className="space-y-3 rounded-xl border border-border bg-secondary/10 p-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-Mail der Person"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Name (optional)"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          >
            {SUPPORTER_ROLES.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Persönliche Nachricht (optional)"
            rows={2}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <Button type="submit" disabled={submitting} className="w-full">
            <UserPlus className="mr-2 h-4 w-4" aria-hidden />
            {submitting ? "Wird erstellt…" : "Einladungslink erstellen"}
          </Button>
        </form>

        {status && <p className="text-sm text-accent">{status}</p>}

        {inviteLink && (
          <div className="flex gap-2 rounded-xl border border-accent/30 bg-accent/5 p-3">
            <input readOnly value={inviteLink} className="min-w-0 flex-1 bg-transparent text-xs" />
            <Button type="button" variant="outline" size="sm" onClick={copyLink}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        )}

        {members.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <Shield className="h-3.5 w-3.5" aria-hidden />
              Hat Zugang
            </p>
            <ul className="space-y-2">
              {members.map((m) => (
                <li key={m.userId} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
                  <span>{m.displayName || m.email}</span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">
                    {ROLE_LABELS[m.role] ?? m.role}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {pending.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Ausstehend</p>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {pending.map((p) => (
                <li key={p.id}>{p.email} · {ROLE_LABELS[p.role] ?? p.role}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
