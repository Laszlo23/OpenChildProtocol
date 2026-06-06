/** Server-side letter helpers (mirrors src/lib/case-master.ts) */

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

function formatBirthDateDe(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!d || !m || !y) return iso;
  return `${d}.${m}.${y}`;
}

function formatGuardianAddress(data: CaseMasterData): string {
  const parts = [
    data.guardianAddress,
    [data.guardianPostalCode, data.guardianCity].filter(Boolean).join(" "),
  ].filter(Boolean);
  return parts.join(", ");
}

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
  lines.push(data.guardianFullName);
  const addr = formatGuardianAddress(data);
  if (addr) lines.push(addr);
  if (data.guardianPhone) lines.push(`Tel.: ${data.guardianPhone}`);
  return lines.join("\n");
}

export const PARENTING_TONE_PROMPT = `Tonfall: Kind im Mittelpunkt; kooperative Elternschaft; keine Drohungen oder Ultimaten; sachlich wie Top-Familienanwalt in AT; ABGB/KKG-konform; lösungsorientiert.`;

export function buildCourtLetterDraft(data: CaseMasterData, mode: string, userMessage: string): string {
  const subjects: Record<string, string> = {
    letter_youth_office: "Stellungnahme / Anfrage im Kindeswohl-Verfahren",
    access_request: "Antrag auf Akteneinsicht",
    appeal_draft: "Rekurs gegen Beschluss",
    court_letter: "Schriftliche Stellungnahme",
    default: "Schriftliche Mitteilung im Familienverfahren",
  };
  const header = formatLetterHeader(data, subjects[mode] ?? subjects.default);
  const today = new Date().toLocaleDateString("de-AT", { day: "numeric", month: "long", year: "numeric" });
  const childRef = data.childFullName;
  let body = userMessage;
  if (mode === "letter_youth_office") {
    body = `bezugnehmend auf das Verfahren betreffend mein Kind ${childRef} (geb. ${formatBirthDateDe(data.childBirthDate)})${data.caseNumber ? `, AZ ${data.caseNumber}` : ""}:\n\n${userMessage}\n\nIch bitte um Rückmeldung im Sinne des Kindeswohls.`;
  } else if (mode === "access_request") {
    body = `hiermit beantrage ich Akteneinsicht${data.caseNumber ? ` (${data.caseNumber})` : ""}.\n\n${userMessage}`;
  } else if (mode === "appeal_draft") {
    body = `gegen den Beschluss betreffend ${childRef} lege ich Rekurs ein:\n\n${userMessage}`;
  }
  return `${header}\n\n${today}\n\nSehr geehrte Damen und Herren,\n\n${body}\n\nMit freundlichen Grüßen\n\n${data.guardianFullName}`;
}
