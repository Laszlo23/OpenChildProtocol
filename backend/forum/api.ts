import { api, APIError } from "encore.dev/api";
import { db } from "../shared/db";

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
      .slice(0, 80) +
    "-" +
    Date.now().toString(36)
  );
}

export const listTopics = api(
  { expose: true, method: "GET", path: "/forum/topics" },
  async (): Promise<{
    topics: {
      slug: string;
      title: string;
      authorName: string;
      category: string;
      excerpt: string;
      replyCount: number;
      createdAt: string;
    }[];
  }> => {
    const topics: {
      slug: string;
      title: string;
      authorName: string;
      category: string;
      excerpt: string;
      replyCount: number;
      createdAt: string;
    }[] = [];
    for await (const row of db.query<{
      slug: string;
      title: string;
      author_name: string;
      category: string;
      body: string;
      created_at: Date;
      reply_count: number;
    }>`
      SELECT t.slug, t.title, t.author_name, t.category, t.body, t.created_at,
             (SELECT COUNT(*)::int FROM forum_replies r WHERE r.topic_id = t.id) AS reply_count
      FROM forum_topics t ORDER BY t.created_at DESC LIMIT 100
    `) {
      topics.push({
        slug: row.slug,
        title: row.title,
        authorName: row.author_name,
        category: row.category,
        excerpt: row.body.slice(0, 160) + (row.body.length > 160 ? "…" : ""),
        replyCount: row.reply_count,
        createdAt: row.created_at.toISOString(),
      });
    }
    return { topics };
  },
);

export const getTopic = api(
  { expose: true, method: "GET", path: "/forum/topics/:slug" },
  async ({ slug }: { slug: string }) => {
    const row = await db.queryRow<{
      id: string;
      slug: string;
      title: string;
      body: string;
      author_name: string;
      category: string;
      created_at: Date;
    }>`SELECT id, slug, title, body, author_name, category, created_at FROM forum_topics WHERE slug = ${slug}`;
    if (!row) throw APIError.notFound("topic not found");

    const replies: { id: string; body: string; authorName: string; createdAt: string }[] = [];
    for await (const r of db.query<{ id: string; body: string; author_name: string; created_at: Date }>`
      SELECT id, body, author_name, created_at FROM forum_replies
      WHERE topic_id = ${row.id} ORDER BY created_at ASC
    `) {
      replies.push({
        id: r.id,
        body: r.body,
        authorName: r.author_name,
        createdAt: r.created_at.toISOString(),
      });
    }

    return {
      slug: row.slug,
      title: row.title,
      body: row.body,
      authorName: row.author_name,
      category: row.category,
      createdAt: row.created_at.toISOString(),
      replies,
    };
  },
);

export const createTopic = api(
  { expose: true, method: "POST", path: "/forum/topics" },
  async (req: { title: string; body: string; authorName: string; category?: string }) => {
    const slug = slugify(req.title);
    const row = await db.queryRow<{ slug: string }>`
      INSERT INTO forum_topics (slug, title, body, author_name, category)
      VALUES (${slug}, ${req.title.trim()}, ${req.body.trim()}, ${req.authorName.trim()}, ${req.category ?? "allgemein"})
      RETURNING slug
    `;
    return { slug: row!.slug };
  },
);

export const createReply = api(
  { expose: true, method: "POST", path: "/forum/replies" },
  async (req: { slug: string; body: string; authorName: string }) => {
    const topic = await db.queryRow<{ id: string }>`SELECT id FROM forum_topics WHERE slug = ${req.slug}`;
    if (!topic) throw APIError.notFound("topic not found");
    await db.exec`
      INSERT INTO forum_replies (topic_id, body, author_name)
      VALUES (${topic.id}, ${req.body.trim()}, ${req.authorName.trim()})
    `;
    return { ok: true };
  },
);

export const seedForum = api(
  { expose: true, method: "POST", path: "/forum/seed" },
  async (): Promise<{ seeded: number }> => {
    const count = await db.queryRow<{ c: number }>`SELECT COUNT(*)::int AS c FROM forum_topics`;
    if ((count?.c ?? 0) > 0) return { seeded: 0 };

    const seeds = [
      {
        title: "Wie dokumentiere ich Besuche ohne es dem Kind schwer zu machen?",
        body: "Ich möchte transparent sein, aber Liam soll nicht das Gefühl haben, überwacht zu werden. Was macht ihr — Memos, Fotos, gar nichts?",
        author: "Maria R.",
        category: "co-parenting",
      },
      {
        title: "Kindesanhörung — was fragen Gerichte wirklich?",
        body: "Unser Kind ist 9. Hat jemand Erfahrung, wie Anhörungen in Wien ablaufen? Welche Fragen sind normal?",
        author: "Thomas K.",
        category: "verfahren",
      },
      {
        title: "Positive Erziehung statt Drohungen — wie bleibt man sachlich?",
        body: "Der Ex-Partner eskaliert per Mail. Ich will beim Kind stabil bleiben. Tipps für deeskalierende Kommunikation?",
        author: "Sandra M.",
        category: "erziehung",
      },
    ];

    for (const s of seeds) {
      const slug = slugify(s.title);
      await db.exec`
        INSERT INTO forum_topics (slug, title, body, author_name, category)
        VALUES (${slug}, ${s.title}, ${s.body}, ${s.author}, ${s.category})
      `;
    }
    return { seeded: seeds.length };
  },
);
