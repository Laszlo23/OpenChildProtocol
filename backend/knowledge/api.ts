import { api, APIError } from "encore.dev/api";
import { db } from "../shared/db";

interface KnowledgeArticleSummary {
  slug: string;
  title: string;
  category: string;
}

interface ListKnowledgeResponse {
  articles: KnowledgeArticleSummary[];
}

interface KnowledgeArticle {
  title: string;
  content: string;
  category: string;
}

export const list = api(
  { expose: true, method: "GET", path: "/knowledge" },
  async (): Promise<ListKnowledgeResponse> => {
    const articles: KnowledgeArticleSummary[] = [];
    for await (const row of db.query<KnowledgeArticleSummary>`
      SELECT slug, title, category FROM knowledge_articles ORDER BY title
    `) {
      articles.push(row);
    }
    return { articles };
  },
);

export const get = api(
  { expose: true, method: "GET", path: "/knowledge/:slug" },
  async ({ slug }: { slug: string }): Promise<KnowledgeArticle> => {
    const row = await db.queryRow<KnowledgeArticle>`
      SELECT title, content, category FROM knowledge_articles WHERE slug = ${slug}
    `;
    if (!row) throw APIError.notFound("article not found");
    return row;
  },
);
