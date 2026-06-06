import type { ProcedureCheckAnswers } from "@/components/transparency/ProcedureCheckWizard";

export interface ScoreBreakdownItem {
  criterion: string;
  met: boolean;
  points: number;
}

export interface ProcedureCheckResult {
  id: string;
  bundesland: string;
  transparencyScore: number;
  scoreBreakdown: ScoreBreakdownItem[];
  recommendations: string[];
  createdAt: string;
}

const STORAGE_KEY = "ks_fall_check_result";

export function calculateProcedureScore(answers: ProcedureCheckAnswers): {
  score: number;
  breakdown: ScoreBreakdownItem[];
} {
  const criteria: ScoreBreakdownItem[] = [
    { criterion: "Kind persönlich angehört", met: answers.childHeard, points: 15 },
    { criterion: "Beide Eltern angehört", met: answers.bothParentsHeard, points: 12 },
    { criterion: "Gutachten vorhanden", met: answers.expertReport, points: 10 },
    { criterion: "Dokumente beider Seiten berücksichtigt", met: answers.bothSidesDocs, points: 12 },
    { criterion: "Gewalt dokumentiert (Transparenz)", met: answers.documentedViolence, points: 8 },
    { criterion: "Entscheidung später geändert (Nachvollziehbarkeit)", met: answers.decisionChanged, points: 8 },
    { criterion: "Offene Fristen bekannt", met: answers.openDeadlines, points: 10 },
    { criterion: "Rechtsvertretung vorhanden", met: answers.legalRepresentation, points: 15 },
    {
      criterion: "Kontaktabbruch dokumentiert (≤3 Monate)",
      met: answers.contactBreakMonths <= 3,
      points: 10,
    },
  ];
  const score = Math.min(100, criteria.reduce((sum, c) => sum + (c.met ? c.points : 0), 0));
  return { score, breakdown: criteria };
}

function buildRecommendations(answers: ProcedureCheckAnswers, breakdown: ScoreBreakdownItem[]): string[] {
  const tips: string[] = [];
  if (!answers.childHeard) {
    tips.push("Kindesanhörung ist zentral — dokumentieren Sie, ob und wann Ihr Kind gehört wurde (KinderStimme-Memos).");
  }
  if (!answers.bothParentsHeard) {
    tips.push("Beide Eltern sollten angehört werden. Notieren Sie Termine und Inhalte im Evidence Vault.");
  }
  if (!answers.expertReport) {
    tips.push("Ein Sachverständigengutachten kann das Kindeswohl strukturiert abbilden — prüfen Sie Akteneinsicht.");
  }
  if (!answers.bothSidesDocs) {
    tips.push("Stellen Sie sicher, dass Ihre Unterlagen vollständig im Verfahren sind (Vault + Agent-Schreiben).");
  }
  if (!answers.legalRepresentation) {
    tips.push("Rechtsvertretung stärkt die Nachvollziehbarkeit — auch Beratungshilfe prüfen.");
  }
  if (answers.contactBreakMonths > 3) {
    tips.push("Längerer Kontaktabbruch: Foto-Nachweise und Memos können den Verlauf für das Gericht sichtbar machen.");
  }
  const metCount = breakdown.filter((b) => b.met).length;
  if (metCount >= 6) {
    tips.push("Gute Basis — halten Sie die Chronik aktuell für Transparenz und Ihr Kind.");
  } else {
    tips.push("Der Fall-Check zeigt Lücken in der Dokumentation — kein Urteil über Sie, sondern Orientierung für nächste Schritte.");
  }
  tips.push("Das Kind steht im Mittelpunkt: sachlich dokumentieren, ohne Schuldzuweisungen.");
  return tips;
}

export function buildLocalProcedureResult(answers: ProcedureCheckAnswers, id = "local"): ProcedureCheckResult {
  const { score, breakdown } = calculateProcedureScore(answers);
  return {
    id,
    bundesland: answers.bundesland,
    transparencyScore: score,
    scoreBreakdown: breakdown,
    recommendations: buildRecommendations(answers, breakdown),
    createdAt: new Date().toISOString(),
  };
}

export function saveProcedureResult(result: ProcedureCheckResult) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result));
  sessionStorage.setItem(`${STORAGE_KEY}_${result.id}`, JSON.stringify(result));
}

export function loadProcedureResult(id: string): ProcedureCheckResult | null {
  try {
    const raw = sessionStorage.getItem(`${STORAGE_KEY}_${id}`) ?? sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ProcedureCheckResult;
    if (parsed.id !== id && id !== "local" && id !== "demo") {
      const specific = sessionStorage.getItem(`${STORAGE_KEY}_${id}`);
      if (specific) return JSON.parse(specific) as ProcedureCheckResult;
    }
    return parsed;
  } catch {
    return null;
  }
}
