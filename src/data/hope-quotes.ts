export interface HopeQuote {
  text: string;
  author?: string;
}

/** Rotating quotes — für Eltern in schweren Momenten. */
export const HOPE_QUOTES: HopeQuote[] = [
  {
    text: "Kinder brauchen vor allem eins: Eltern, die da sind, die zuhören und die bleiben — auch wenn das System kompliziert wird.",
  },
  {
    text: "Ein Kind vergisst nicht, wer kämpft. Ihr Engagement ist für Ihr Kind der sicherste Hafen.",
    author: "KinderStimme",
  },
  {
    text: "Gerechtigkeit für Eltern ist oft auch Schutz für Kinder — weil stabile, liebevolle Bezugspersonen das Fundament sind.",
  },
  {
    text: "Organisation ist kein Bürokratie-Spiel. Sie gibt Ihnen Raum, präsent und ruhig für Ihr Kind da zu sein.",
  },
  {
    text: "Jeder Termin, jedes Dokument, jede Nachricht — am Ende geht es immer um ein Kind, das gehört werden will.",
  },
  {
    text: "Liebevolle Eltern sind nicht perfekt. Sie sind anwesend. Das ist mehr wert als jedes Gutachten.",
  },
  {
    text: "Ihr Fall ist schwer — aber Sie sind nicht allein. Schritt für Schritt, dokumentiert und nachvollziehbar.",
  },
  {
    text: "Was Sie heute für Ihr Kind ordnen, schafft morgen Klarheit — für Sie, für Behörden, und vor allem für Ihr Kind.",
  },
  {
    text: "Auch wenn es sich gerade unmöglich anfühlt: Ein neuer Tag bringt neue Möglichkeiten. Atmen Sie. Dann der nächste kleine Schritt.",
  },
  {
    text: "Verzweiflung ist kein Versagen — es ist ein Zeichen, wie sehr Ihnen Ihr Kind am Herzen liegt. Sie dürfen Hilfe annehmen.",
    author: "KinderStimme",
  },
  {
    text: "Dokumentieren heißt nicht misstrauisch sein. Es heißt: Ich schütze mein Kind und mich — sachlich und nachvollziehbar.",
  },
  {
    text: "Ihr Kind braucht keine perfekte Lösung heute. Es braucht Sie — ruhig, liebevoll, so gut es gerade geht.",
  },
  {
    text: "Wenn das System langsam wirkt, erinnert es oft daran: Sie sind der/die Konstante in Ihres Kindes Leben. Das zählt.",
  },
  {
    text: "Stille Stunden mit Ihrem Kind sind keine Zeitverschwendung. Sie sind der Gegenpol zu Stress und Streit.",
  },
  {
    text: "Sie haben schon so viel getragen. Es ist erlaubt, kurz innezuhalten — und dann weiterzumachen, für Ihr Kind.",
    author: "KinderStimme",
  },
  {
    text: "Kooperation ist Stärke, nicht Schwäche. Wer sachlich bleibt, gibt seinem Kind Orientierung.",
  },
  {
    text: "Nicht alles, was unfair wirkt, bleibt ungesehen. Ihre sorgfältige Chronik kann später entscheidend sein.",
  },
  {
    text: "Heute reicht ein kleiner Sieg: ein Memo, ein Foto, ein ruhiges Gespräch. Morgen baut darauf auf.",
  },
  {
    text: "Ihr Kind spürt, wenn Sie kämpfen — und wenn Sie lieben. Beides können Sie gleichzeitig.",
  },
  {
    text: "Es gibt Menschen, die Ihnen glauben. Und es gibt dieses Tool, damit Fakten für Sie sprechen können.",
    author: "KinderStimme",
  },
];

const VISIT_QUOTE_KEY = "ks_hope_quote_index";
const VISIT_QUOTE_AT = "ks_hope_quote_at";
/** Quote wechselt alle 4 Stunden oder bei manuellem Refresh */
const ROTATE_MS = 4 * 60 * 60 * 1000;

function pickIndex(exclude?: number): number {
  if (HOPE_QUOTES.length <= 1) return 0;
  let idx = Math.floor(Math.random() * HOPE_QUOTES.length);
  while (idx === exclude) idx = Math.floor(Math.random() * HOPE_QUOTES.length);
  return idx;
}

export function quoteForDay(date = new Date()): HopeQuote {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000,
  );
  return HOPE_QUOTES[dayOfYear % HOPE_QUOTES.length]!;
}

/** Wechselndes Zitat pro Besuch / alle paar Stunden — aufheitern wenn es drückt. */
export function quoteForVisit(forceNew = false): HopeQuote {
  if (typeof sessionStorage === "undefined") return quoteForDay();

  const now = Date.now();
  const storedAt = Number(sessionStorage.getItem(VISIT_QUOTE_AT) ?? "0");
  const storedIdx = sessionStorage.getItem(VISIT_QUOTE_KEY);

  if (!forceNew && storedIdx !== null && now - storedAt < ROTATE_MS) {
    const idx = Number(storedIdx);
    if (idx >= 0 && idx < HOPE_QUOTES.length) return HOPE_QUOTES[idx]!;
  }

  const prev = storedIdx !== null ? Number(storedIdx) : undefined;
  const idx = forceNew ? pickIndex(prev) : pickIndex();
  sessionStorage.setItem(VISIT_QUOTE_KEY, String(idx));
  sessionStorage.setItem(VISIT_QUOTE_AT, String(now));
  return HOPE_QUOTES[idx]!;
}
