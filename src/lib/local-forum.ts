/** Lokales Forum (Demo / offline). */

export interface ForumTopic {
  slug: string;
  title: string;
  body: string;
  authorName: string;
  category: string;
  createdAt: string;
  replyCount: number;
}

export interface ForumReply {
  id: string;
  slug: string;
  body: string;
  authorName: string;
  createdAt: string;
}

const TOPICS_KEY = "ks_forum_topics";
const REPLIES_KEY = "ks_forum_replies";

const SEED_TOPICS: ForumTopic[] = [
  {
    slug: "dokumentation-besuche",
    title: "Wie dokumentiere ich Besuche ohne es dem Kind schwer zu machen?",
    body: "Ich möchte transparent sein, aber mein Kind soll nicht das Gefühl haben, überwacht zu werden. Was macht ihr — Memos, Fotos, gar nichts?",
    authorName: "Maria R.",
    category: "co-parenting",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    replyCount: 2,
  },
  {
    slug: "kindesanhoerung-wien",
    title: "Kindesanhörung — was fragen Gerichte wirklich?",
    body: "Unser Kind ist 9. Hat jemand Erfahrung, wie Anhörungen in Wien ablaufen?",
    authorName: "Thomas K.",
    category: "verfahren",
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString(),
    replyCount: 1,
  },
  {
    slug: "positiv-erziehen-sachlich",
    title: "Positive Erziehung statt Drohungen — wie bleibt man sachlich?",
    body: "Der andere Elternteil eskaliert per Mail. Ich will beim Kind stabil bleiben. Tipps?",
    authorName: "Sandra M.",
    category: "erziehung",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    replyCount: 0,
  },
];

const SEED_REPLIES: ForumReply[] = [
  {
    id: "r1",
    slug: "dokumentation-besuche",
    body: "Ich schreibe kurze Memos nur für mich — ohne dem Kind zu erzählen. Hilft beim Agent für Schreiben.",
    authorName: "Klaudia",
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: "r2",
    slug: "dokumentation-besuche",
    body: "Foto-Nachweise nur wenn behauptet wird, Besuche seien schlecht — immer mit Datum und Kontext.",
    authorName: "Peter H.",
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

function ensureSeeded() {
  if (!localStorage.getItem(TOPICS_KEY)) {
    localStorage.setItem(TOPICS_KEY, JSON.stringify(SEED_TOPICS));
    localStorage.setItem(REPLIES_KEY, JSON.stringify(SEED_REPLIES));
  }
}

export function localListForumTopics(): ForumTopic[] {
  ensureSeeded();
  try {
    return JSON.parse(localStorage.getItem(TOPICS_KEY) ?? "[]");
  } catch {
    return SEED_TOPICS;
  }
}

export function localGetForumTopic(slug: string): { topic: ForumTopic; replies: ForumReply[] } | null {
  ensureSeeded();
  const topics = localListForumTopics();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return null;
  const replies = localListForumReplies(slug);
  return { topic: { ...topic, replyCount: replies.length }, replies };
}

function localListForumReplies(slug: string): ForumReply[] {
  try {
    const all = JSON.parse(localStorage.getItem(REPLIES_KEY) ?? "[]") as ForumReply[];
    return all.filter((r) => r.slug === slug).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch {
    return [];
  }
}

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[äÄ]/g, "ae")
      .replace(/[öÖ]/g, "oe")
      .replace(/[üÜ]/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) +
    "-" +
    Date.now().toString(36)
  );
}

export function localCreateForumTopic(title: string, body: string, authorName: string, category: string): string {
  ensureSeeded();
  const slug = slugify(title);
  const topics = localListForumTopics();
  topics.unshift({
    slug,
    title: title.trim(),
    body: body.trim(),
    authorName: authorName.trim(),
    category,
    createdAt: new Date().toISOString(),
    replyCount: 0,
  });
  localStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
  return slug;
}

export function localCreateForumReply(slug: string, body: string, authorName: string) {
  ensureSeeded();
  const all = JSON.parse(localStorage.getItem(REPLIES_KEY) ?? "[]") as ForumReply[];
  all.push({
    id: crypto.randomUUID(),
    slug,
    body: body.trim(),
    authorName: authorName.trim(),
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem(REPLIES_KEY, JSON.stringify(all));
  const topics = localListForumTopics();
  const idx = topics.findIndex((t) => t.slug === slug);
  if (idx >= 0) {
    topics[idx]!.replyCount = all.filter((r) => r.slug === slug).length;
    localStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
  }
}

export const FORUM_CATEGORIES: { id: string; label: string }[] = [
  { id: "allgemein", label: "Allgemein" },
  { id: "co-parenting", label: "Co-Parenting" },
  { id: "verfahren", label: "Verfahren & Gericht" },
  { id: "erziehung", label: "Erziehung & Kind" },
  { id: "fachleute", label: "Für Fachleute" },
];
