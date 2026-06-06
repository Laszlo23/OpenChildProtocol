import { differenceInCalendarDays, isValid, parse, startOfDay } from "date-fns";

export interface DashboardDeadline {
  id: string;
  label: string;
  date: Date;
  source: "timeline" | "manual" | "detected";
}

export interface DashboardSuggestion {
  id: string;
  title: string;
  description: string;
  href: string;
  agentPrompt?: string;
  priority: "high" | "medium" | "low";
}

const DATE_PATTERNS = [
  /(\d{1,2})\.(\d{1,2})\.(\d{4})/g,
  /(\d{1,2})\.(\d{1,2})\.(\d{2})(?!\d)/g,
];

function parseGermanDate(text: string): Date | null {
  for (const pattern of DATE_PATTERNS) {
    pattern.lastIndex = 0;
    const m = pattern.exec(text);
    if (!m) continue;
    const day = Number(m[1]);
    const month = Number(m[2]);
    let year = Number(m[3]);
    if (year < 100) year += 2000;
    const d = parse(`${day}.${month}.${year}`, "d.M.yyyy", new Date());
    if (isValid(d)) return startOfDay(d);
  }
  return null;
}

export function extractDeadlinesFromTimeline(
  events: { id: string; title: string; body?: string; occurredAt: string }[],
): DashboardDeadline[] {
  const found: DashboardDeadline[] = [];
  const seen = new Set<string>();

  for (const ev of events) {
    const blob = `${ev.title} ${ev.body ?? ""}`;
    const lower = blob.toLowerCase();
    if (!lower.includes("frist") && !lower.includes("termin") && !lower.includes("bis zum")) {
      const occurred = startOfDay(new Date(ev.occurredAt));
      if (isValid(occurred)) {
        const key = occurred.toISOString();
        if (!seen.has(key)) {
          seen.add(key);
          found.push({
            id: `ev-${ev.id}`,
            label: ev.title,
            date: occurred,
            source: "timeline",
          });
        }
      }
      continue;
    }

    const parsed = parseGermanDate(blob);
    if (parsed) {
      const key = parsed.toISOString();
      if (!seen.has(key)) {
        seen.add(key);
        found.push({
          id: `frist-${ev.id}`,
          label: ev.title.replace(/Frist/i, "Frist").slice(0, 80),
          date: parsed,
          source: "detected",
        });
      }
    }
  }

  return found.sort((a, b) => a.date.getTime() - b.date.getTime());
}

const MANUAL_DEADLINES_KEY = "ks_manual_deadlines";

export function loadManualDeadlines(caseId: string): DashboardDeadline[] {
  try {
    const raw = localStorage.getItem(`${MANUAL_DEADLINES_KEY}_${caseId}`);
    if (!raw) return [];
    const items = JSON.parse(raw) as { id: string; label: string; date: string }[];
    return items
      .map((d) => ({
        id: d.id,
        label: d.label,
        date: startOfDay(new Date(d.date)),
        source: "manual" as const,
      }))
      .filter((d) => isValid(d.date));
  } catch {
    return [];
  }
}

export function saveManualDeadline(caseId: string, label: string, date: Date) {
  const existing = loadManualDeadlines(caseId);
  const next = [
    ...existing,
    {
      id: `manual-${Date.now()}`,
      label,
      date: date.toISOString(),
    },
  ];
  localStorage.setItem(`${MANUAL_DEADLINES_KEY}_${caseId}`, JSON.stringify(next));
}

export function mergeDeadlines(
  timeline: DashboardDeadline[],
  manual: DashboardDeadline[],
): DashboardDeadline[] {
  const map = new Map<string, DashboardDeadline>();
  for (const d of [...timeline, ...manual]) {
    map.set(`${d.date.toISOString()}-${d.label}`, d);
  }
  return [...map.values()].sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function nextUpcomingDeadline(deadlines: DashboardDeadline[], from = new Date()): DashboardDeadline | null {
  const today = startOfDay(from);
  const upcoming = deadlines.filter((d) => d.date >= today);
  return upcoming[0] ?? null;
}

export function daysUntil(date: Date, from = new Date()): number {
  return differenceInCalendarDays(startOfDay(date), startOfDay(from));
}

export interface CaseSnapshot {
  hasCase: boolean;
  docCount: number;
  anchoredCount: number;
  eventCount: number;
  messageCount: number;
  hasUpcomingDeadline: boolean;
}

export function buildSuggestions(snapshot: CaseSnapshot): DashboardSuggestion[] {
  const items: DashboardSuggestion[] = [];

  if (!snapshot.hasCase) {
    items.push({
      id: "create-case",
      title: "Fall anlegen",
      description: "Starten Sie mit einem Fall — alles Weitere baut darauf auf. Ihr Kind steht im Mittelpunkt.",
      href: "/app/vault",
      priority: "high",
    });
    return items;
  }

  if (snapshot.docCount === 0) {
    items.push({
      id: "upload-doc",
      title: "Erstes Dokument sichern",
      description: "JPG, PNG oder PDF — der Agent erstellt eine lesbare Abschrift.",
      href: "/app/vault",
      agentPrompt: "Welche Dokumente sollte ich zuerst für meinen Obsorge-Fall sichern?",
      priority: "high",
    });
  }

  if (snapshot.docCount > 0 && snapshot.anchoredCount < snapshot.docCount) {
    items.push({
      id: "verify-docs",
      title: "Nachweis verifizieren",
      description: "Verifizieren Sie Ihre Dokumente — so können Sie Fakten belegen, nicht nur behaupten.",
      href: "/app/vault",
      priority: "high",
    });
  }

  if (snapshot.eventCount < 3) {
    items.push({
      id: "timeline",
      title: "Timeline pflegen",
      description: "Tragen Sie Termine und Ereignisse ein — eine klare Chronologie hilft Ihnen und Ihrem Kind.",
      href: "/app/board",
      priority: "medium",
    });
  }

  if (snapshot.messageCount === 0) {
    items.push({
      id: "board-intro",
      title: "Erste Nachricht im Board",
      description: "Halten Sie Beteiligte sachlich informiert — für weniger Konflikt, mehr Fokus aufs Kind.",
      href: "/app/board",
      agentPrompt: "Wie formuliere ich eine sachliche erste Nachricht im Familienboard?",
      priority: "medium",
    });
  }

  items.push({
    id: "fall-check",
    title: "Transparenz-Check",
    description: "Prüfen Sie, wie nachvollziehbar Ihr Verfahren dokumentiert ist — neutral und ohne Anklage.",
    href: "/fall-check",
    priority: "low",
  });

  items.push({
    id: "agent-frist",
    title: "Fristen klären",
    description: "Der Agent hilft, Fristen aus Schreiben zu erkennen — fügen Sie den Text ein.",
    href: "/app/agent",
    agentPrompt: "Bitte erkenne alle Fristen in folgendem Schreiben und erkläre sie in einfacher Sprache:",
    priority: "medium",
  });

  return items.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });
}

export function agentTipForSnapshot(snapshot: CaseSnapshot): string {
  if (!snapshot.hasCase) {
    return "Beginnen Sie mit einem Fall im Vault. Jede sichere Dokumentation ist ein Schritt zu mehr Klarheit — für Sie und für Ihr Kind.";
  }
  if (snapshot.docCount === 0) {
    return "Ihr nächster sinnvoller Schritt: ein Gerichtsschreiben oder Jugendamts-Brief hochladen. Dokumentierte Fakten stärken Ihre Position — ruhig und sachlich.";
  }
  if (snapshot.anchoredCount === 0) {
    return "Verifizieren Sie Ihre hochgeladenen Dokumente. Ein nachweisbarer Zeitstempel zeigt: Dieses Dokument existierte zu diesem Zeitpunkt — das schafft Vertrauen.";
  }
  if (!snapshot.hasUpcomingDeadline) {
    return "Tragen Sie die nächste Frist oder den nächsten Termin ein. So verpassen Sie nichts Wichtiges und können entspannt für Ihr Kind da sein.";
  }
  return "Sie sind gut organisiert. Nutzen Sie das Board für sachliche Kommunikation — Ihr Kind profitiert, wenn Erwachsene strukturiert bleiben.";
}
