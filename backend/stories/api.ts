import { api } from "encore.dev/api";
import { db } from "../shared/db";

function redactStory(text: string): string {
  return text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[EMAIL]")
    .replace(/(\+43|0)\s?[\d\s\-/]{6,14}/g, "[TELEFON]")
    .replace(/\b[A-ZÄÖÜ][a-zäöüß]+\s+[A-ZÄÖÜ][a-zäöüß]+\b/g, "[NAME]");
}

interface StoryItem {
  id: string;
  body: string;
  region?: string;
}

interface ListStoriesResponse {
  stories: StoryItem[];
}

export const submit = api(
  { expose: true, method: "POST", path: "/stories" },
  async (req: { body: string; region?: string }): Promise<{ id: string; status: string }> => {
    const redacted = redactStory(req.body);
    const row = await db.queryRow<{ id: string }>`
      INSERT INTO stories (body, region, status)
      VALUES (${redacted}, ${req.region ?? null}, 'pending')
      RETURNING id
    `;
    return { id: row!.id, status: "pending" };
  },
);

export const listApproved = api(
  { expose: true, method: "GET", path: "/stories" },
  async (): Promise<ListStoriesResponse> => {
    const stories: StoryItem[] = [];
    for await (const row of db.query<{ id: string; body: string; region: string | null }>`
      SELECT id, body, region FROM stories WHERE status = 'approved' ORDER BY created_at DESC LIMIT 50
    `) {
      stories.push({
        id: row.id,
        body: row.body,
        ...(row.region ? { region: row.region } : {}),
      });
    }
    return { stories };
  },
);

export const moderate = api(
  { expose: true, method: "POST", path: "/stories/:id/moderate" },
  async (req: { id: string; status: "approved" | "rejected" }): Promise<{ ok: boolean }> => {
    await db.exec`UPDATE stories SET status = ${req.status} WHERE id = ${req.id}`;
    return { ok: true };
  },
);
