import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { BookHeart } from "lucide-react";
import { useApp, isLocalUser } from "@/lib/app-context";
import { backend } from "@/lib/api/backend";
import { localListMemos, localGetCase } from "@/lib/local-auth";
import { normalizeMemo, type CaseMemo, type MemoCreateInput } from "@/lib/case-memo";
import { MemoTypeCapture } from "@/components/memos/MemoTypeCapture";
import { MemoFeed } from "@/components/memos/MemoFeed";
import { MoodObserverChart } from "@/components/memos/MoodObserverChart";
import { saveCaseMemo } from "@/lib/save-memo";

export const Route = createFileRoute("/app/memos")({
  component: MemosPage,
});

function MemosPage() {
  const { user, activeCaseId } = useApp();
  const [memos, setMemos] = useState<CaseMemo[]>([]);
  const [childName, setChildName] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  const loadMemos = useCallback(async () => {
    if (!activeCaseId) {
      setMemos([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (user && isLocalUser(user)) {
        setMemos(localListMemos(activeCaseId));
        const c = localGetCase(user.id, activeCaseId);
        setChildName(c?.childFullName);
      } else {
        const r = await backend.board.listMemos(activeCaseId);
        setMemos(r.memos.map((m) => normalizeMemo({ ...m, memoType: m.memoType as CaseMemo["memoType"] })));
        const md = await backend.cases.getMasterData(activeCaseId).catch(() => null);
        setChildName(md?.childFullName);
      }
    } catch {
      if (activeCaseId) setMemos(localListMemos(activeCaseId));
    } finally {
      setLoading(false);
    }
  }, [user, activeCaseId]);

  useEffect(() => {
    loadMemos();
  }, [loadMemos]);

  async function handleCreate(input: Omit<MemoCreateInput, "caseId" | "authorId" | "authorRole" | "authorName">) {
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

  if (!user) {
    return (
      <p>
        <Link to="/app/login" className="underline">Anmelden</Link>, um Fall-Memos zu führen.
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
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3">
          <BookHeart className="h-8 w-8 text-accent" aria-hidden />
          <div>
            <h1 className="display text-3xl">Fall-Memos & Nachweise</h1>
            <p className="text-sm text-muted-foreground">
              Kurznotizen, Foto-Beweise, offizielle Termine und richterliche Vorkommnisse — mit Zeugen und Zeitstempel.
            </p>
          </div>
        </div>
      </div>

      <MemoTypeCapture onSubmit={handleCreate} />

      <MoodObserverChart memos={memos} childName={childName} />

      <section>
        <h2 className="mb-4 font-serif text-xl">Chronik ({memos.length})</h2>
        {loading ? (
          <p className="text-sm text-muted-foreground">Memos werden geladen…</p>
        ) : (
          <MemoFeed memos={memos} />
        )}
      </section>
    </div>
  );
}
