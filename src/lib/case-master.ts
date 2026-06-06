/** Fall-Stammdaten für österreichische Gerichtsschreiben */

export interface CaseMasterData {
  childFullName: string;
  childBirthDate: string;
  guardianFullName: string;
  guardianAddress?: string;
  guardianPostalCode?: string;
  guardianCity?: string;
  guardianPhone?: string;
  caseNumber?: string;
  courtName?: string;
  courtAddress?: string;
  region?: string;
}

export interface CaseMasterFormState extends CaseMasterData {
  title: string;
}

export const EMPTY_MASTER: CaseMasterFormState = {
  title: "",
  childFullName: "",
  childBirthDate: "",
  guardianFullName: "",
  guardianAddress: "",
  guardianPostalCode: "",
  guardianCity: "",
  guardianPhone: "",
  caseNumber: "",
  courtName: "",
  courtAddress: "",
  region: "Wien",
};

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

export function isMasterComplete(data: Partial<CaseMasterData>): boolean {
  return Boolean(data.childFullName?.trim() && data.childBirthDate && data.guardianFullName?.trim());
}

export function formatGuardianAddress(data: CaseMasterData): string {
  const parts = [
    data.guardianAddress,
    [data.guardianPostalCode, data.guardianCity].filter(Boolean).join(" "),
  ].filter(Boolean);
  return parts.join(", ");
}

/** Block für Agent & Schreiben — alle Pflichtangaben in österreichischem Stil */
export function formatLetterHeader(data: CaseMasterData, title?: string): string {
  const lines: string[] = [];
  if (data.courtName) {
    lines.push(`An das ${data.courtName}`);
    if (data.courtAddress) lines.push(data.courtAddress);
    lines.push("");
  }
  if (data.caseNumber) lines.push(`Aktenzeichen: ${data.caseNumber}`);
  if (title) lines.push(`Betreff: ${title}`);
  lines.push(`Kind: ${data.childFullName}, geb. ${formatBirthDateDe(data.childBirthDate)}`);
  lines.push(`${data.guardianFullName}`);
  const addr = formatGuardianAddress(data);
  if (addr) lines.push(addr);
  if (data.guardianPhone) lines.push(`Tel.: ${data.guardianPhone}`);
  return lines.join("\n");
}

export function formatBirthDateDe(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!d || !m || !y) return iso;
  return `${d}.${m}.${y}`;
}

export const PARENTING_TONE_PROMPT = `Tonfall für alle Schreiben:
- Das Kind steht im Mittelpunkt — nicht Sieg oder Niederlage der Eltern.
- Kooperative, respektvolle Elternschaft: Stabilität, Bindung, Entwicklung des Kindes.
- Keine Drohungen, keine erzieherischen Ultimaten („sonst passiert X").
- Sachlich, präzise, höflich — wie ein/e erfahrene/r Familienrechtsanwalt/in in Österreich.
- Rechtlich korrekt nach ABGB, KKG, EheG; Fristen und Aktenzeichen korrekt nennen.
- Lösungsorientiert: konkrete Vorschläge statt Anklage.`;

export function buildCourtLetterDraft(
  data: CaseMasterData,
  mode: string,
  userMessage: string,
): string {
  const header = formatLetterHeader(data, letterSubject(mode));
  const today = new Date().toLocaleDateString("de-AT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const body = letterBody(mode, userMessage, data);
  const closing = `\nMit freundlichen Grüßen\n\n${data.guardianFullName}`;

  return `${header}\n\n${today}\n\nSehr geehrte Damen und Herren,\n\n${body}${closing}\n\n---\nHinweis: Entwurf zur Prüfung — ersetzt keine anwaltliche Beratung.`;
}

function letterSubject(mode: string): string {
  const map: Record<string, string> = {
    letter_youth_office: "Stellungnahme / Anfrage im Kindeswohl-Verfahren",
    access_request: "Antrag auf Akteneinsicht",
    appeal_draft: "Rekurs gegen Beschluss",
    court_letter: "Schriftliche Stellungnahme",
    default: "Schriftliche Mitteilung im Familienverfahren",
  };
  return map[mode] ?? map.default!;
}

function letterBody(mode: string, message: string, data: CaseMasterData): string {
  const childRef = `mein/meine Kind ${data.childFullName}`;
  switch (mode) {
    case "letter_youth_office":
      return `bezugnehmend auf das Verfahren betreffend ${childRef} (geb. ${formatBirthDateDe(data.childBirthDate)})${data.caseNumber ? `, Aktenzeichen ${data.caseNumber}` : ""}, bringe ich folgendes zur Kenntnis:\n\n${message || "[Ihre sachliche Schilderung]"}\n\nIch bitte um schriftliche Rückmeldung und eine Entscheidung im Sinne des Kindeswohls. Eine kooperative Lösung, die Stabilität und Bindung für mein Kind sichert, liegt mir am Herzen.`;
    case "access_request":
      return `hiermit beantrage ich Akteneinsicht in das Verfahren${data.caseNumber ? ` ${data.caseNumber}` : ""} betreffend ${childRef}.\n\n${message || "Bitte teilen Sie mir mit, wann und wo die Einsichtnahme möglich ist."}`;
    case "appeal_draft":
      return `gegen den mir zugestellten Beschluss im Verfahren betreffend ${childRef} lege ich hiermit Rekurs ein.\n\nBegründung:\n${message || "[Rekursgründe sachlich darlegen — Frist: in der Regel 14 Tage ab Zustellung]"}\n\nDas Kindeswohl und eine stabile, liebevolle Bezugsperson für mein Kind stehen für mich im Vordergrund.`;
    default:
      return `${message || "[Sachliche Darstellung Ihrer Anliegen — der Agent ergänzt mit Ihren Stammdaten oben]"}\n\nFür ${childRef} ist mir eine faire, nachvollziehbare und kindgerechte Regelung wichtig.`;
  }
}
