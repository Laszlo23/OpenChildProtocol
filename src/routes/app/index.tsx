import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useApp, isLocalUser } from "@/lib/app-context";
import { backend } from "@/lib/api/backend";
import { localListCases, localGetCase, localDashboardStats, localListDocuments, localListTimelineEvents } from "@/lib/local-auth";
import { CaseStammdatenCard } from "@/components/vault/CaseStammdatenCard";
import { isMasterComplete, type CaseMasterData } from "@/lib/case-master";
import { HopeQuoteBanner } from "@/components/dashboard/HopeQuoteBanner";
import { DashboardHeader, DashboardQuickActions } from "@/components/dashboard/DashboardQuickActions";
import { CaseOverviewPanel } from "@/components/dashboard/CaseOverviewPanel";
import { CaseCalendarCard } from "@/components/dashboard/CaseCalendarCard";
import { AgentAdviceCard } from "@/components/dashboard/AgentAdviceCard";
import { CaseAccessPanel } from "@/components/dashboard/CaseAccessPanel";
import {
  agentTipForSnapshot,
  buildSuggestions,
  extractDeadlinesFromTimeline,
  loadManualDeadlines,
  mergeDeadlines,
  type DashboardDeadline,
} from "@/lib/dashboard";
import { DEMO_EMAIL } from "@/lib/demo-seed";

export const Route = createFileRoute("/app/")({
  component: DashboardPage,
});

function DashboardPage() {
  const { user, activeCaseId, setActiveCaseId } = useApp();
  const [cases, setCases] = useState<{ id: string; title: string; region?: string }[]>([]);
  const [docCount, setDocCount] = useState(0);
  const [anchoredCount, setAnchoredCount] = useState(0);
  const [eventCount, setEventCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);
  const [deadlines, setDeadlines] = useState<DashboardDeadline[]>([]);
  const [loading, setLoading] = useState(true);
  const [master, setMaster] = useState<(CaseMasterData & { title?: string }) | null>(null);

  const activeCase = cases.find((c) => c.id === activeCaseId) ?? cases[0] ?? null;

  const refreshDeadlines = useCallback(async (caseId: string, events: { id: string; title: string; body?: string; occurredAt: string }[]) => {
    const fromTimeline = extractDeadlinesFromTimeline(events);
    const manual = loadManualDeadlines(caseId);
    setDeadlines(mergeDeadlines(fromTimeline, manual));
  }, []);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    async function load() {
      if (isLocalUser(user)) {
        const localCases = localListCases(user!.id);
        setCases(localCases);
        const caseId = activeCaseId ?? localCases[0]?.id ?? null;
        if (caseId && !activeCaseId) setActiveCaseId(caseId);
        if (caseId) {
          const stats = localDashboardStats(caseId);
          setDocCount(stats.docCount);
          setAnchoredCount(stats.anchoredCount);
          setEventCount(stats.eventCount);
          setMessageCount(stats.messageCount);
          const events = localListTimelineEvents(caseId).map((e) => ({
            id: e.id,
            title: e.title,
            body: e.body,
            occurredAt: e.occurredAt,
          }));
          await refreshDeadlines(caseId, events);
        }
        setLoading(false);
        return;
      }

      try {
        const r = await backend.cases.list(user!.id);
        setCases(r.cases);
        const caseId = activeCaseId ?? r.cases[0]?.id ?? null;
        if (caseId && !activeCaseId) setActiveCaseId(caseId);
        if (!caseId) return;
        const [timeline, docs, board] = await Promise.all([
          backend.cases.timeline(caseId).catch(() => ({ events: [] })),
          backend.vault.list(caseId).catch(() => ({ documents: [] })),
          backend.board.list(caseId).catch(() => ({ messages: [] })),
        ]);
        const documents = docs.documents as { anchorStatus: string }[];
        setDocCount(documents.length);
        setAnchoredCount(documents.filter((d) => d.anchorStatus === "anchored").length);
        setEventCount(timeline.events.length);
        setMessageCount(board.messages.length);
        await refreshDeadlines(caseId, timeline.events);
      } catch {
        const localCases = localListCases(user!.id);
        setCases(localCases);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user, activeCaseId, setActiveCaseId, refreshDeadlines]);

  useEffect(() => {
    if (!activeCaseId || !user) return;

    if (isLocalUser(user)) {
      const stats = localDashboardStats(activeCaseId);
      setDocCount(stats.docCount);
      setAnchoredCount(stats.anchoredCount);
      setEventCount(stats.eventCount);
      setMessageCount(stats.messageCount);
      const events = localListTimelineEvents(activeCaseId).map((e) => ({
        id: e.id,
        title: e.title,
        body: e.body,
        occurredAt: e.occurredAt,
      }));
      refreshDeadlines(activeCaseId, events);
      return;
    }

    Promise.all([
      backend.cases.timeline(activeCaseId),
      backend.vault.list(activeCaseId),
      backend.board.list(activeCaseId),
    ])
      .then(async ([timeline, docs, board]) => {
        const documents = docs.documents as { anchorStatus: string }[];
        setDocCount(documents.length);
        setAnchoredCount(documents.filter((d) => d.anchorStatus === "anchored").length);
        setEventCount(timeline.events.length);
        setMessageCount(board.messages.length);
        await refreshDeadlines(activeCaseId, timeline.events);
      })
      .catch(() => {});
  }, [activeCaseId, refreshDeadlines, user]);

  useEffect(() => {
    if (!user || !activeCaseId) {
      setMaster(null);
      return;
    }
    const active = cases.find((c) => c.id === activeCaseId);
    if (isLocalUser(user)) {
      const c = localGetCase(user.id, activeCaseId);
      if (c) {
        setMaster({
          title: c.title,
          childFullName: c.childFullName ?? "",
          childBirthDate: c.childBirthDate ?? "",
          guardianFullName: c.guardianFullName ?? "",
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
      setMaster({
        title: active?.title,
        childFullName: d.childFullName ?? "",
        childBirthDate: d.childBirthDate ?? "",
        guardianFullName: d.guardianFullName ?? "",
        guardianAddress: d.guardianAddress,
        guardianPostalCode: d.guardianPostalCode,
        guardianCity: d.guardianCity,
        guardianPhone: d.guardianPhone,
        caseNumber: d.caseNumber,
        courtName: d.courtName,
        courtAddress: d.courtAddress,
        region: d.region,
        complete: d.complete,
      } as CaseMasterData & { title?: string; complete?: boolean });
    }).catch(() => setMaster(null));
  }, [user, activeCaseId, cases]);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <HopeQuoteBanner />
        <p className="mt-8 text-muted-foreground">
          Melden Sie sich an, um Ihr persönliches Fall-Dashboard zu nutzen — mit Kalender, Fristen und Agent-Tipps.
        </p>
        <Link to="/app/login" className="mt-6 inline-block rounded-full bg-foreground px-6 py-3 text-sm text-background">
          Anmelden
        </Link>
      </div>
    );
  }

  const snapshot = {
    hasCase: !!activeCase,
    docCount,
    anchoredCount,
    eventCount,
    messageCount,
    hasUpcomingDeadline: deadlines.some((d) => d.date >= new Date()),
  };
  const suggestions = buildSuggestions(snapshot);
  const tip = agentTipForSnapshot(snapshot);

  return (
    <div className="space-y-8">
      <HopeQuoteBanner />
      <DashboardHeader name={user.displayName.split(" ")[0] ?? user.displayName} />

      {user.email === DEMO_EMAIL && (
        <p className="rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-muted-foreground">
          Demo-Fall aktiv — Maria Roberts & Liam (Obsorge Wien). Alle Daten sind lokal im Browser. Erkunden Sie Memos, Vault, Agent und Board.
        </p>
      )}

      {cases.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Aktiver Fall:</span>
          <select
            value={activeCaseId ?? ""}
            onChange={(e) => setActiveCaseId(e.target.value || null)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Dashboard wird geladen…</p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <CaseOverviewPanel
              caseTitle={activeCase?.title ?? null}
              region={activeCase?.region}
              docCount={docCount}
              anchoredCount={anchoredCount}
              eventCount={eventCount}
              messageCount={messageCount}
              suggestions={suggestions}
            />
          </div>
          <div className="space-y-6 lg:col-span-2">
            {master && (
              <CaseStammdatenCard
                data={{
                  ...master,
                  title: master.title ?? activeCase?.title ?? "",
                  complete: isMasterComplete(master),
                }}
              />
            )}
            <CaseCalendarCard
              caseId={activeCaseId}
              deadlines={deadlines}
              onDeadlineAdded={() => {
                if (activeCaseId) {
                  backend.cases.timeline(activeCaseId).then((t) => refreshDeadlines(activeCaseId, t.events));
                }
              }}
            />
            <AgentAdviceCard tip={tip} topSuggestion={suggestions[0]} />
            <CaseAccessPanel caseId={activeCaseId} />
          </div>
        </div>
      )}

      {user?.localOnly && (
        <p className="rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-xs text-muted-foreground">
          Demo-Modus aktiv — Daten werden lokal gespeichert. Starten Sie optional <code className="text-foreground">encore run</code> im Backend-Ordner für volle Synchronisation.
        </p>
      )}

      <section>
        <h2 className="mb-4 font-serif text-xl">Schnellzugriff</h2>
        <DashboardQuickActions />
      </section>
    </div>
  );
}
