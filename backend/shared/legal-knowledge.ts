/** Länderspezifisches Familienrecht — Basis für Agent (Stand 2026, Österreich-Schwerpunkt). */

export type CountryCode = "AT" | "DE" | "CH";

export interface LegalArticle {
  id: string;
  country: CountryCode;
  topic: string;
  title: string;
  summary: string;
  citations: string[];
  keywords: string[];
  lastUpdated: string;
}

export const LEGAL_KNOWLEDGE: LegalArticle[] = [
  {
    id: "at-obsorge",
    country: "AT",
    topic: "Obsorge",
    title: "Obsorge und gemeinsame elterliche Verantwortung (Österreich)",
    summary:
      "Obsorge (= Sorgerecht) regelt Personal- und Vermögenssorge. Eltern haben grundsätzlich gemeinsame Obsorge (§ 176 ABGB). Bei Trennung kann das Gericht alleinige oder geteilte Obsorge anordnen. Entscheidend ist das Kindeswohl (§ 138 Abs 3 ABGB).",
    citations: ["ABGB §§ 138, 176", "Kinderrechtskonvention Art. 3, 12"],
    keywords: ["obsorge", "sorgerecht", "custody", "abgb"],
    lastUpdated: "2026-01-15",
  },
  {
    id: "at-umgang",
    country: "AT",
    topic: "Umgangsrecht",
    title: "Umgangsrecht / Kontaktrecht",
    summary:
      "Das Kind hat das Recht auf Kontakt zu beiden Elternteilen (§ 148 ABGB). Gerichte können Umgangszeiten festlegen. Kontaktverweigerung ohne triftigen Grund kann rechtliche Schritte auslösen. Dokumentation von Besuchen dient dem Kindeswohl, nicht der Eskalation.",
    citations: ["ABGB §§ 148, 149", "KKG"],
    keywords: ["umgang", "besuch", "kontakt", "besuchsrecht"],
    lastUpdated: "2026-01-15",
  },
  {
    id: "at-kindesanhoerung",
    country: "AT",
    topic: "Kindesanhörung",
    title: "Kindesanhörung im Verfahren",
    summary:
      "Kinder haben das Recht, gehört zu werden (Art. 12 UN-KRK). Gerichte sollen das Kind altersgerecht anhören. Die Anhörung fließt in die Kindeswohlprüfung ein, ist aber nicht bindend.",
    citations: ["UN-KRK Art. 12", "§ 138 Abs 2 ABGB", "KKG § 51"],
    keywords: ["anhörung", "kindesanhörung", "stimme", "gehört"],
    lastUpdated: "2026-02-01",
  },
  {
    id: "at-fristen",
    country: "AT",
    topic: "Fristen",
    title: "Rekursfristen und Beschwerden",
    summary:
      "Gegen Beschlüsse in Familienverfahren: Rekurs binnen 14 Tagen ab Zustellung (§ 461 ZPO analog). Fristversäumnis nur ausnahmsweise wiederherstellbar. Fristen schriftlich notieren und im Vault dokumentieren.",
    citations: ["§ 461 ZPO", "§ 40 AußStrG"],
    keywords: ["frist", "rekurs", "beschwerde", "zustellung"],
    lastUpdated: "2026-01-20",
  },
  {
    id: "at-jugendamt",
    country: "AT",
    topic: "Jugendamt",
    title: "Jugendamt und Kindeswohlgefährdung",
    summary:
      "Das Jugendamt (KKG) berät, unterstützt und greift bei Kindeswohlgefährdung ein. Maßnahmen sollen das Kind schützen und Familien stärken. Kooperation dokumentieren — Gesprächsnotizen als Memos sichern.",
    citations: ["KKG", "§ 166 B-VG (Landeskompetenz)"],
    keywords: ["jugendamt", "kkg", "hilfe", "gefährdung"],
    lastUpdated: "2026-02-10",
  },
  {
    id: "de-sorgerecht",
    country: "DE",
    topic: "Sorgerecht",
    title: "Gemeinsames Sorgerecht (Deutschland)",
    summary:
      "Eltern haben gemeinsame elterliche Sorge (§ 1626 BGB). Bei Trennung bleibt gemeinsame Sorge grundsätzlich bestehen, außer bei erheblichem Nachteil. Gerichte entscheiden nach Kindeswohl (§ 1696 BGB).",
    citations: ["BGB §§ 1626, 1684, 1696"],
    keywords: ["sorgerecht", "obsorge", "deutschland", "bgb"],
    lastUpdated: "2026-01-15",
  },
  {
    id: "de-umgang",
    country: "DE",
    topic: "Umgangsrecht",
    title: "Umgangsrecht nach BGB",
    summary:
      "§ 1684 BGB: Kind hat Anspruch auf Umgang mit jedem Elternteil. Gericht kann Umfang festlegen. Kindeswohl steht im Vordergrund.",
    citations: ["BGB § 1684"],
    keywords: ["umgang", "besuchsrecht", "deutschland"],
    lastUpdated: "2026-01-15",
  },
  {
    id: "ch-elterliche",
    country: "CH",
    topic: "Elterliche Sorge",
    title: "Elterliche Sorge (Schweiz)",
    summary:
      "Schweizer ZGB: Eltern üben gemeinsam elterliche Sorge aus (Art. 301 ZGB). Bei Scheidung/Trennung kann Gericht Sorge und Umgang regeln. Kindesanhörung ab ca. 12 Jahren wichtig.",
    citations: ["ZGB Art. 296 ff.", "Kinderrechtskonvention"],
    keywords: ["schweiz", "zgb", "elterliche sorge"],
    lastUpdated: "2026-01-15",
  },
  {
    id: "all-kinderrechte",
    country: "AT",
    topic: "Kinderrechte",
    title: "UN-Kinderrechtskonvention — Kind im Mittelpunkt",
    summary:
      "Art. 3: Kindeswohl als oberstes Kriterium. Art. 12: Anhörung. Art. 9: Kontakt zu beiden Eltern. Diese Prinzipien gelten in AT, DE und CH. Plattform und Agent orientieren sich daran — ohne Drohkultur, mit Kooperation.",
    citations: ["UN-KRK Art. 3, 9, 12"],
    keywords: ["kinderrechte", "krk", "kindeswohl", "kooperation"],
    lastUpdated: "2026-03-01",
  },
  {
    id: "all-erziehung",
    country: "AT",
    topic: "Erziehung",
    title: "Bindungsorientierte Erziehung in Verfahren",
    summary:
      "Stabile Bezugspersonen, vorhersehbare Abläufe und sachliche Kommunikation schützen Kinder in Trennungsverfahren. Positive Erziehung bedeutet: Grenzen mit Respekt, keine Ultimaten, Kind nicht in Loyalitätskonflikte ziehen.",
    citations: ["Fachliteratur Bindungstheorie", "Kindeswohl-Leitlinien"],
    keywords: ["erziehung", "bindung", "co-parenting", "positiv"],
    lastUpdated: "2026-03-01",
  },
];

export function legalKnowledgeForCountry(country: CountryCode): LegalArticle[] {
  return LEGAL_KNOWLEDGE.filter((a) => a.country === country || a.id.startsWith("all-"));
}

export function searchLegalKnowledge(query: string, country: CountryCode = "AT"): LegalArticle[] {
  const q = query.toLowerCase();
  const pool = legalKnowledgeForCountry(country);
  return pool.filter(
    (a) =>
      a.keywords.some((k) => q.includes(k) || k.includes(q)) ||
      a.title.toLowerCase().includes(q) ||
      a.topic.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q),
  );
}

export function formatLegalContext(country: CountryCode): string {
  const articles = legalKnowledgeForCountry(country).slice(0, 8);
  return articles
    .map((a) => `[${a.topic}] ${a.title} (${a.citations.join(", ")}): ${a.summary}`)
    .join("\n\n");
}

export function detectCountryFromRegion(region?: string): CountryCode {
  if (!region) return "AT";
  const r = region.toLowerCase();
  if (r.includes("deutsch") || r.includes("bayern") || r.includes("berlin")) return "DE";
  if (r.includes("schweiz") || r.includes("zürich") || r.includes("bern")) return "CH";
  return "AT";
}
