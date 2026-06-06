export const BUNDESLAENDER = [
  "Wien",
  "Niederösterreich",
  "Oberösterreich",
  "Steiermark",
  "Tirol",
  "Kärnten",
  "Salzburg",
  "Vorarlberg",
  "Burgenland",
] as const;

export const CASE_TOPICS = [
  { id: "obsorge", label: "Obsorge" },
  { id: "kontaktrecht", label: "Kontaktrecht" },
  { id: "pflegefamilie", label: "Pflegefamilie" },
  { id: "gutachten", label: "Gutachten" },
  { id: "kontaktabbruch", label: "Kontaktabbruch" },
  { id: "rekurs", label: "Rekurs" },
] as const;

export const PROBLEM_TYPES = [
  { id: "verzoegerung", label: "Verzögerung" },
  { id: "fehlende_anhoerung", label: "Fehlende Anhörung" },
  { id: "kontaktabbruch", label: "Kontaktabbruch" },
  { id: "gutachten", label: "Gutachten" },
  { id: "kommunikation", label: "Kommunikation" },
  { id: "sonstiges", label: "Sonstiges" },
] as const;

export const DUMMY_TRANSPARENCY_INDEX = {
  casesDocumented: 72,
  avgDurationMonths: 14.2,
  contactBreakRate: 0.33,
  childHeardRate: 0.71,
  expertReportRate: 0.52,
  decisionChangedRate: 0.18,
  appealSuccessRate: 0.23,
  avgDaysToFirstHearing: 87,
  avgDaysToFirstContact: 112,
  kAnonymity: 5,
  hasEnoughData: true,
};

export const DUMMY_PUBLIC_CASES = [
  {
    slug: "wien-obsorge-2024",
    title: "Obsorge-Verfahren mit Gutachten",
    summary: "Nach Trennung der Eltern wurde die Obsorge neu geregelt. Das Kind wurde im Verlauf persönlich angehört.",
    bundesland: "Wien",
    topic: "obsorge",
    durationMonths: 14,
    outcome: "Geteilte Obsorge",
    childHeard: true,
    decisionChanged: false,
    status: "abgeschlossen",
  },
  {
    slug: "steiermark-kontaktabbruch",
    title: "Kontaktabbruch über 8 Monate",
    summary: "Umgang wurde ausgesetzt. Dokumentation des Kontaktabbruchs über mehrere Monate.",
    bundesland: "Steiermark",
    topic: "kontaktabbruch",
    durationMonths: 18,
    outcome: "Umgang teilweise wiederhergestellt",
    childHeard: false,
    decisionChanged: true,
    status: "entscheidung_geaendert",
  },
];
