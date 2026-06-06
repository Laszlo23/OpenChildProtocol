import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { useApp, isLocalUser } from "@/lib/app-context";
import { backend } from "@/lib/api/backend";
import { localListMemos, localListMessages, localSetMessages } from "@/lib/local-auth";
import { MemoTypeCapture } from "@/components/memos/MemoTypeCapture";
import { MemoFeed } from "@/components/memos/MemoFeed";
import { saveCaseMemo } from "@/lib/save-memo";
import type { MemoCreateInput } from "@/lib/case-memo";

export const Route = createFileRoute("/app/board")({
  component: BoardPage,
});

const ROLE_LABELS: Record<string, string> = {
  parent: "Elternteil",
  foster: "Pflegeeltern",
  lawyer: "Anwalt",
  psychologist: "Psychologe",
  authority: "Behörde",
  supporter: "Vertrauensperson",
  admin: "Admin",
};

function roleBadge(role: string) {
  return ROLE_LABELS[role] ?? role;
}

function BoardPage() {
  const { user, activeCaseId } = useApp();
  const [messages, setMessages] = useState<{ id: string; authorRole: string; body: string; createdAt: string }[]>([]);
  const [memos, setMemos] = useState<import("@/lib/case-memo").CaseMemo[]>([]);
  const [body, setBody] = useState("");
  const [coachInput, setCoachInput] = useState("");
  const [coachOutput, setCoachOutput] = useState("");
  const [tab, setTab] = useState<"board" | "diary" | "coach" | "invite">("board");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("parent");
  const [inviteMsg, setInviteMsg] = useState("");
  const [exportStatus, setExportStatus] = useState("");

  const loadMemos = useCallback(async () => {
    if (!activeCaseId) return;
    try {
      if (user && isLocalUser(user)) {
        setMemos(localListMemos(activeCaseId));
      } else {
        const r = await backend.board.listMemos(activeCaseId);
        setMemos(r.memos);
      }
    } catch {
      setMemos(localListMemos(activeCaseId));
    }
  }, [user, activeCaseId]);

  useEffect(() => {
    if (!activeCaseId) return;
    if (user && isLocalUser(user)) {
      setMessages(
        localListMessages(activeCaseId).map((m) => ({
          id: m.id,
          authorRole: m.authorRole,
          body: m.body,
          createdAt: m.createdAt,
        })),
      );
      loadMemos();
      return;
    }
    backend.board.list(activeCaseId).then((r) => setMessages(r.messages)).catch(() => {
      if (activeCaseId) {
        setMessages(
          localListMessages(activeCaseId).map((m) => ({
            id: m.id,
            authorRole: m.authorRole,
            body: m.body,
            createdAt: m.createdAt,
          })),
        );
      }
    });
    loadMemos();
  }, [activeCaseId, loadMemos, user]);

  async function postMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !activeCaseId || !body) return;
    if (isLocalUser(user)) {
      const list = localListMessages(activeCaseId);
      list.push({
        id: crypto.randomUUID(),
        caseId: activeCaseId,
        authorId: user.id,
        authorRole: user.role,
        authorName: user.displayName,
        body,
        createdAt: new Date().toISOString(),
      });
      localSetMessages(activeCaseId, list);
      setMessages(list.map((m) => ({ id: m.id, authorRole: m.authorRole, body: m.body, createdAt: m.createdAt })));
      setBody("");
      return;
    }
    await backend.board.post({
      caseId: activeCaseId,
      authorId: user.id,
      authorRole: user.role,
      body,
    });
    const r = await backend.board.list(activeCaseId);
    setMessages(r.messages);
    setBody("");
  }

  async function runCoach() {
    const r = await backend.board.coach(coachInput);
    setCoachOutput(r.suggested);
  }

  async function handleMemo(input: Omit<MemoCreateInput, "caseId" | "authorId" | "authorRole" | "authorName">) {
    if (!user || !activeCaseId) return;
    await saveCaseMemo(user, {
      ...input,
      caseId: activeCaseId,
      authorId: user.id,
      authorRole: user.role,
      authorName: user.displayName,
    });
    await loadMemos();
  }

  async function sendInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCaseId || !inviteEmail) return;
    const r = await backend.board.invite({ caseId: activeCaseId, email: inviteEmail, role: inviteRole });
    setInviteMsg(r.message);
    setInviteEmail("");
  }

  async function exportTimeline() {
    if (!activeCaseId) return;
    try {
      const data = await backend.board.exportTimeline(activeCaseId);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `timeline-${activeCaseId}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus("Timeline als JSON exportiert (PDF folgt in Phase 2).");
    } catch {
      setExportStatus("Export fehlgeschlagen.");
    }
  }

  if (!user) {
    return (
      <p>
        <Link to="/app/login" className="underline">Anmelden</Link>, um das Familienboard zu nutzen.
      </p>
    );
  }

  if (!activeCaseId) {
    return (
      <p>
        Bitte zuerst einen Fall im <Link to="/app/vault" className="underline">Evidence Vault</Link> anlegen.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-3xl">Familienboard</h1>
        <button
          type="button"
          onClick={exportTimeline}
          className="rounded-full border border-border px-4 py-2 text-xs"
        >
          Timeline exportieren
        </button>
      </div>
      {exportStatus && <p className="mt-2 text-xs text-muted-foreground">{exportStatus}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        {(["board", "diary", "coach", "invite"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-xs ${tab === t ? "bg-foreground text-background" : "border border-border"}`}
          >
            {t === "board" ? "Nachrichten" : t === "diary" ? "Memos" : t === "coach" ? "Co-Parenting" : "Einladen"}
          </button>
        ))}
      </div>

      {tab === "board" && (
        <>
          <form onSubmit={postMessage} className="mt-6 flex gap-2">
            <input
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Nachricht an alle Beteiligten…"
              className="flex-1 rounded-xl border border-border px-4 py-2 text-sm"
            />
            <button type="submit" className="rounded-full bg-foreground px-4 py-2 text-sm text-background">
              Senden
            </button>
          </form>
          <ul className="mt-6 space-y-4">
            {messages.map((m) => (
              <li key={m.id} className="rounded-xl border border-border p-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent">
                    {roleBadge(m.authorRole)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(m.createdAt).toLocaleDateString("de-AT")}
                  </span>
                </div>
                <p className="mt-2 text-sm">{m.body}</p>
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === "diary" && (
        <div className="mt-6 space-y-6">
          <MemoTypeCapture onSubmit={handleMemo} />
          <p className="text-center text-sm text-muted-foreground">
            <Link to="/app/memos" className="text-accent underline underline-offset-4">
              Vollständige Memo-Chronik & Stimmungsverlauf →
            </Link>
          </p>
          <MemoFeed memos={memos.slice(0, 5)} />
        </div>
      )}

      {tab === "coach" && (
        <div className="mt-6 space-y-4">
          <textarea
            value={coachInput}
            onChange={(e) => setCoachInput(e.target.value)}
            placeholder="Ihre Nachricht…"
            className="w-full rounded-xl border border-border p-3 text-sm"
            rows={3}
          />
          <button type="button" onClick={runCoach} className="rounded-full bg-foreground px-4 py-2 text-sm text-background">
            Deeskalierend umformulieren
          </button>
          {coachOutput && (
            <div className="rounded-xl border border-border bg-secondary/20 p-4 text-sm">{coachOutput}</div>
          )}
        </div>
      )}

      {tab === "invite" && (
        <form onSubmit={sendInvite} className="mt-6 space-y-4 rounded-xl border border-border p-6">
          <p className="text-sm text-muted-foreground">Beteiligte per E-Mail einladen (Beta).</p>
          <input
            type="email"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="E-Mail"
            className="w-full rounded-xl border border-border px-4 py-2 text-sm"
          />
          <select
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
            className="w-full rounded-xl border border-border px-4 py-2 text-sm"
          >
            <option value="parent">Elternteil</option>
            <option value="foster">Pflegeeltern</option>
            <option value="lawyer">Anwalt</option>
            <option value="psychologist">Psychologe</option>
            <option value="supporter">Vertrauensperson</option>
            <option value="authority">Behörde</option>
          </select>
          <button type="submit" className="rounded-full bg-foreground px-4 py-2 text-sm text-background">
            Einladung senden
          </button>
          {inviteMsg && <p className="text-sm text-accent">{inviteMsg}</p>}
        </form>
      )}
    </div>
  );
}
