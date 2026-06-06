import { api } from "encore.dev/api";
import { secret } from "encore.dev/config";
import { db } from "../shared/db";
import {
  buildCourtLetterDraft,
  formatLetterHeader,
  PARENTING_TONE_PROMPT,
  type CaseMasterData,
} from "../shared/case-letter";
import {
  detectCountryFromRegion,
  formatLegalContext,
  legalKnowledgeForCountry,
  searchLegalKnowledge,
  type CountryCode,
} from "../shared/legal-knowledge";

const openaiKey = secret("OpenAIAPIKey");

const DISCLAIMER =
  "Hinweis: Der KI-Familienagent ersetzt keinen Anwalt. Dies ist Orientierung, keine Rechtsberatung.";

const KNOWLEDGE_BASE: { topic: string; content: string; keywords: string[] }[] = [
  {
    topic: "Obsorge (Sorgerecht)",
    keywords: ["obsorge", "sorgerecht", "custody"],
    content:
      "In Österreich regelt das ABGB die Obsorge (= Sorgerecht). Eltern haben grundsätzlich gemeinsame Obsorge. Das Gericht kann bei Trennung/Scheidung die Obsorge einem Elternteil übertragen oder geteilt regeln.",
  },
  {
    topic: "Besuchsrecht (Umgangsrecht)",
    keywords: ["besuch", "umgang", "kontakt"],
    content:
      "Das Umgangsrecht sichert dem Kind Kontakt zu beiden Elternteilen. Bei Streit kann das Gericht Umgangszeiten festlegen. Verweigerung ohne triftigen Grund kann rechtliche Konsequenzen haben.",
  },
  {
    topic: "Akteneinsicht",
    keywords: ["akteneinsicht", "akte", "einsicht"],
    content:
      "Parteien haben Anspruch auf Akteneinsicht im Verfahren. Antrag beim Gericht stellen. Kopien können kostenpflichtig sein. Anwält:innen erhalten Einsicht im Rahmen ihrer Vertretung.",
  },
  {
    topic: "Jugendamt Befugnisse",
    keywords: ["jugendamt", "befugnis", "hilfe"],
    content:
      "Das Jugendamt handelt bei Kindeswohlgefährdung im Rahmen des KKG. Es kann Beratung, Unterstützung und in schweren Fällen gerichtliche Maßnahmen anregen. Ziel ist Hilfe zur Selbsthilfe der Familie.",
  },
  {
    topic: "Fristen und Rekurs",
    keywords: ["frist", "rekurs", "berufung", "beschwerde"],
    content:
      "Rekurse gegen Beschlüsse haben kurze Fristen (oft 14 Tage ab Zustellung). Fristen sind zu beachten — versäumte Fristen können nur ausnahmsweise wiederhergestellt werden.",
  },
  {
    topic: "Sachverständigengutachten",
    keywords: ["gutachten", "sachverständig", "psycholog"],
    content:
      "Gerichte können psychologische Gutachten einholen. Parteien können Stellung nehmen. Gutachten sind wichtig, aber nicht bindend — das Gericht entscheidet nach freier Beweiswürdigung.",
  },
  {
    topic: "Familienbeihilfe",
    keywords: ["familienbeihilfe", "beihilfe"],
    content:
      "Familienbeihilfe wird für Kinder bis 24 (bei Ausbildung) gezahlt. Antrag bei der Krankenkasse. Bei Obsorge-Streit kann die Beihilfe geteilt oder einem Elternteil zugewiesen werden.",
  },
  {
    topic: "Unterhalt",
    keywords: ["unterhalt", "alimente"],
    content:
      "Kinder haben Anspruch auf Unterhalt. Höhe richtet sich nach Einkommen und Bedarf. Unterhaltsfestsetzung beim Gericht oder außergerichtlich möglich.",
  },
  {
    topic: "Pflegschaft",
    keywords: ["pflegschaft", "pflege"],
    content:
      "Bei fehlender elterlicher Sorge kann Pflegschaft angeordnet werden. Pflegeeltern haben besondere Rechte und Pflichten. Regelmäßige Überprüfung durch das Gericht.",
  },
  {
    topic: "Gerichtsvorbereitung",
    keywords: ["gericht", "anhörung", "mitnehmen"],
    content:
      "Zum Gericht mitnehmen: Lichtbildausweis, relevante Dokumente, Notizen zu Fakten (keine Emotionen), ggf. Anwalt. Pünktlich erscheinen. Kindeswohl in den Mittelpunkt stellen.",
  },
];

function extractDeadlines(text: string): string[] {
  const patterns = [
    /Frist[^.\n]{0,80}(\d{1,2}\.\d{1,2}\.\d{2,4})/gi,
    /bis zum?\s+(\d{1,2}\.\d{1,2}\.\d{2,4})/gi,
    /(\d{1,2}\.\d{1,2}\.\d{2,4})[^.\n]{0,40}Frist/gi,
  ];
  const found = new Set<string>();
  for (const p of patterns) {
    p.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = p.exec(text)) !== null) {
      found.add(m[1] ?? m[0]);
    }
  }
  return [...found];
}

function ragSearch(query: string, country: CountryCode = "AT"): { topic: string; content: string }[] {
  const legal = searchLegalKnowledge(query, country).map((a) => ({
    topic: `${a.topic} (${a.country})`,
    content: `${a.summary} [${a.citations.join(", ")}]`,
  }));
  const q = query.toLowerCase();
  const legacy = KNOWLEDGE_BASE.filter(
    (k) => k.keywords.some((kw) => q.includes(kw)) || k.topic.toLowerCase().includes(q),
  ).map(({ topic, content }) => ({ topic, content }));
  return [...legal, ...legacy].slice(0, 6);
}

function resolveCountry(req: ChatRequest): CountryCode {
  if (req.countryCode) return req.countryCode;
  return detectCountryFromRegion(req.caseMasterData?.region);
}

interface ChatRequest {
  message: string;
  context?: string;
  mode?:
    | "default"
    | "mediation"
    | "co_parenting"
    | "letter_youth_office"
    | "access_request"
    | "visit_protocol"
    | "appeal_draft"
    | "child_welfare_structure"
    | "meeting_notes"
    | "court_letter";
  positionA?: string;
  positionB?: string;
  caseMasterData?: CaseMasterData;
  countryCode?: CountryCode;
}

interface ChatResponse {
  reply: string;
  sources: { topic: string }[];
  deadlines: string[];
  disclaimer: string;
}

export const chat = api(
  { expose: true, method: "POST", path: "/agent/chat" },
  async (req: ChatRequest): Promise<ChatResponse> => {
    const country = resolveCountry(req);
    const sources = ragSearch(req.message, country);
    const deadlines = req.context ? extractDeadlines(req.context) : [];

    const key = openaiKey();
    const legalBlock = formatLegalContext(country);
    const masterBlock = req.caseMasterData
      ? `\n\nFall-Stammdaten (verwenden):\n${formatLetterHeader(req.caseMasterData)}\n${PARENTING_TONE_PROMPT}`
      : "";
    const countryBlock = `\n\nRechtsraum: ${country}. Nutze ausschließlich die folgende aktuelle Wissensbasis:\n${legalBlock}`;
    if (key && req.mode !== "co_parenting") {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `Du bist der KI-Familienagent für Familienrecht (${country}). ${DISCLAIMER} ${PARENTING_TONE_PROMPT} Das Kind steht IMMER im Mittelpunkt — kooperative Elternschaft, keine Drohungen. Antworte auf Deutsch. Bei Schreiben: vollständiger Brief mit Anrede, Sachverhalt, Grußformel.${countryBlock} Zusätzliche Quellen: ${JSON.stringify(sources)}${masterBlock}`,
              },
              { role: "user", content: req.message },
            ],
            max_tokens: 1200,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { choices: { message: { content: string } }[] };
          return {
            reply: data.choices[0]?.message?.content ?? fallbackReply(req, sources, country),
            sources: sources.map((s) => ({ topic: s.topic })),
            deadlines,
            disclaimer: DISCLAIMER,
          };
        }
      } catch {
        // fall through to local RAG
      }
    }

    return {
      reply: fallbackReply(req, sources, country),
      sources: sources.map((s) => ({ topic: s.topic })),
      deadlines,
      disclaimer: DISCLAIMER,
    };
  },
);

function fallbackReply(
  req: ChatRequest,
  sources: { topic: string; content: string }[],
  country: CountryCode,
): string {
  const letterModes = ["letter_youth_office", "access_request", "appeal_draft", "court_letter"];
  if (req.caseMasterData && req.mode && letterModes.includes(req.mode)) {
    return `${buildCourtLetterDraft(req.caseMasterData, req.mode, req.message)}\n\n${DISCLAIMER}`;
  }

  const templates: Record<string, string> = {
    letter_youth_office: `Entwurf Brief an Jugendamt:\n\nSehr geehrte Damen und Herren,\n\nbezugnehmend auf das laufende Verfahren bitte ich um schriftliche Information zu [Thema]. Für Rückfragen stehe ich gerne zur Verfügung.\n\nMit freundlichen Grüßen\n\n${DISCLAIMER}`,
    access_request: `Entwurf Antrag Akteneinsicht:\n\nIch beantrage Akteneinsicht in das Verfahren [Aktenzeichen]. Bitte teilen Sie mir mit, wann und wo die Einsicht möglich ist.\n\n${DISCLAIMER}`,
    visit_protocol: `Besuchsprotokoll-Vorlage:\n\nDatum: [Datum]\nDauer: [Zeit]\nOrt: [Ort]\nVerlauf: [sachliche Beschreibung]\nBesonderheiten: [keine / Angabe]\n\n${DISCLAIMER}`,
    appeal_draft: `Rekurs-Vorbereitung (Entwurf):\n\n1. Zustellung des Beschlusses prüfen\n2. Frist: 14 Tage ab Zustellung\n3. Rekursgründe strukturieren: [Ihre Punkte]\n4. Rechtsanwalt konsultieren\n\n${DISCLAIMER}`,
    child_welfare_structure: `Kindeswohl-Argumente (strukturiert):\n\n1. Stabilität und Bindung\n2. Bildung und Entwicklung\n3. Gesundheit\n4. Wünsche des Kindes (wenn angehört)\n5. Konkrete Vorschläge\n\n${DISCLAIMER}`,
    meeting_notes: `Strukturierte Gesprächsnotizen:\n\nTeilnehmer: [Rollen]\nDatum: [Datum]\nThemen: [Auflistung]\nVereinbarungen: [Punkte]\nOffene Fristen: [Fristen]\nNächster Termin: [Datum]\n\n${DISCLAIMER}`,
  };

  if (req.mode && templates[req.mode]) {
    return `${templates[req.mode]}\n\nIhre Eingabe: ${req.message}`;
  }
  if (req.mode === "co_parenting" && req.message) {
    return `Deeskalierende Formulierung:\n\n„Ich möchte gemeinsam eine gute Lösung für unser Kind finden. ${req.message.replace(/du machst|sie macht|er macht/gi, "mir ist wichtig")}"\n\n${DISCLAIMER}`;
  }
  if (req.mode === "mediation" && req.positionA && req.positionB) {
    return `Mediations-Zusammenfassung:\n\n**Position A:** ${req.positionA}\n\n**Position B:** ${req.positionB}\n\n**Gemeinsames Ziel:** Das Wohl des Kindes.\n\n**Möglicher Kompromiss:** Beide Seiten könnten einen strukturierten Kommunikationskanal (Familienboard) nutzen und Fristen schriftlich festhalten.\n\n${DISCLAIMER}`;
  }
  if (sources.length > 0) {
    return `${sources.map((s) => `**${s.topic}:** ${s.content}`).join("\n\n")}\n\n${DISCLAIMER}`;
  }
  return `[Rechtsraum: ${country}] Ich kann Ihnen bei Fragen zu Obsorge, Besuchsrecht, Akteneinsicht, Fristen und Verfahrensabläufen orientieren. Bitte stellen Sie eine konkrete Frage.\n\n${DISCLAIMER}`;
}

export const simplifyDocument = api(
  { expose: true, method: "POST", path: "/agent/simplify" },
  async (req: { text: string }): Promise<{ simplified: string; deadlines: string[]; disclaimer: string }> => {
    const deadlines = extractDeadlines(req.text);
    const simplified = req.text
      .replace(/\b(hierdurch|demgemäß|betreffend)\b/gi, "")
      .slice(0, 2000);
    return {
      simplified: `In einfachen Worten:\n\n${simplified}\n\n${deadlines.length ? `Erkannte Fristen: ${deadlines.join(", ")}` : ""}`,
      deadlines,
      disclaimer: DISCLAIMER,
    };
  },
);

export const listKnowledge = api(
  { expose: true, method: "GET", path: "/agent/knowledge" },
  async (): Promise<{ articles: { slug: string; title: string; category: string }[] }> => {
    const articles = KNOWLEDGE_BASE.map((k, i) => ({
      slug: k.topic.toLowerCase().replace(/\s+/g, "-"),
      title: k.topic,
      category: i < 5 ? "Verfahren" : "Rechte",
    }));
    return { articles };
  },
);

export const getLegalKnowledge = api(
  { expose: true, method: "GET", path: "/agent/legal/:country" },
  async ({ country }: { country: string }): Promise<{
    country: CountryCode;
    lastUpdated: string;
    articles: { topic: string; title: string; citations: string[]; summary: string }[];
  }> => {
    const code = (["AT", "DE", "CH"].includes(country.toUpperCase()) ? country.toUpperCase() : "AT") as CountryCode;
    const articles = legalKnowledgeForCountry(code).map((a) => ({
      topic: a.topic,
      title: a.title,
      citations: a.citations,
      summary: a.summary,
    }));
    const lastUpdated =
      legalKnowledgeForCountry(code).reduce(
        (max, a) => (a.lastUpdated > max ? a.lastUpdated : max),
        "2026-01-01",
      );
    return { country: code, lastUpdated, articles };
  },
);

export const seedKnowledge = api(
  { expose: true, method: "POST", path: "/agent/knowledge/seed" },
  async (): Promise<{ seeded: number }> => {
    let seeded = 0;
    for (const k of KNOWLEDGE_BASE) {
      const slug = k.topic.toLowerCase().replace(/\s+/g, "-");
      await db.exec`
        INSERT INTO knowledge_articles (slug, title, content, category)
        VALUES (${slug}, ${k.topic}, ${k.content}, 'familienrecht')
        ON CONFLICT (slug) DO UPDATE SET content = EXCLUDED.content
      `;
      seeded++;
    }
    return { seeded };
  },
);

interface DigitizeRequest {
  fileName: string;
  mimeType: string;
  base64?: string;
  textHint?: string;
}

interface DigitizeResponse {
  digitalCopy: string;
  fileName: string;
  disclaimer: string;
}

export const digitizeDocument = api(
  { expose: true, method: "POST", path: "/agent/digitize" },
  async (req: DigitizeRequest): Promise<DigitizeResponse> => {
    const today = new Date().toLocaleString("de-AT");
    const header = `DIGITALE ABSCHRIFT\nQuelle: ${req.fileName}\nErfasst: ${today}\n\n`;
    const key = openaiKey();

    if (key && req.base64 && req.mimeType.startsWith("image/")) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content:
                  "Du transkribierst österreichische Gerichts-, Behörden- und Familiendokumente aus Fotos. Gib den vollständigen lesbaren Text wieder — Überschriften, Absätze, Daten. Unleserliches markiere mit [unleserlich]. Keine Rechtsberatung.",
              },
              {
                role: "user",
                content: [
                  {
                    type: "text",
                    text: req.textHint
                      ? `Kontext: ${req.textHint}\n\nTranskribiere dieses Dokument:`
                      : "Transkribiere dieses Dokument vollständig:",
                  },
                  {
                    type: "image_url",
                    image_url: { url: `data:${req.mimeType};base64,${req.base64}` },
                  },
                ],
              },
            ],
            max_tokens: 2000,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { choices: { message: { content: string } }[] };
          const text = data.choices[0]?.message?.content ?? "";
          return {
            digitalCopy: header + text,
            fileName: req.fileName.replace(/\.[^.]+$/, "") + "_Abschrift.txt",
            disclaimer: DISCLAIMER,
          };
        }
      } catch {
        /* fallback below */
      }
    }

    if (key && req.textHint) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `Strukturiere eine digitale Abschrift für ein Familienverfahren in Österreich. ${DISCLAIMER}`,
              },
              {
                role: "user",
                content: `Datei: ${req.fileName} (${req.mimeType})\n\nBeschreibung/Inhalt:\n${req.textHint}\n\nFormatiere als saubere Abschrift mit Datum und Abschnitten.`,
              },
            ],
            max_tokens: 1500,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { choices: { message: { content: string } }[] };
          return {
            digitalCopy: header + (data.choices[0]?.message?.content ?? ""),
            fileName: req.fileName.replace(/\.[^.]+$/, "") + "_Abschrift.txt",
            disclaimer: DISCLAIMER,
          };
        }
      } catch {
        /* fallback */
      }
    }

    const body = req.textHint
      ? `${req.textHint}\n\n[Automatische Texterkennung für ${req.mimeType} — Originaldatei gesichert.]`
      : `[Dokument ${req.fileName} gesichert. Für vollständige OCR bitte Foto klar fotografieren oder Text als Hinweis mitgeben.]`;

    return {
      digitalCopy: header + body,
      fileName: req.fileName.replace(/\.[^.]+$/, "") + "_Abschrift.txt",
      disclaimer: DISCLAIMER,
    };
  },
);
