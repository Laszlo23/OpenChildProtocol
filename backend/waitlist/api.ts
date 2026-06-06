import { api } from "encore.dev/api";
import { db } from "../shared/db";

interface JoinWaitlistRequest {
  email: string;
  role: string;
}

interface JoinWaitlistResponse {
  id: string;
  message: string;
}

export const join = api(
  { expose: true, method: "POST", path: "/waitlist" },
  async (req: JoinWaitlistRequest): Promise<JoinWaitlistResponse> => {
    const row = await db.queryRow<{ id: string }>`
      INSERT INTO waitlist (email, role)
      VALUES (${req.email}, ${req.role})
      RETURNING id
    `;
    return {
      id: row!.id,
      message: "Vielen Dank! Wir melden uns bei Ihnen.",
    };
  },
);

export const list = api(
  { expose: true, method: "GET", path: "/waitlist" },
  async (): Promise<{ entries: { email: string; role: string; createdAt: string }[] }> => {
    const entries: { email: string; role: string; createdAt: string }[] = [];
    for await (const row of db.query<{ email: string; role: string; created_at: Date }>`
      SELECT email, role, created_at FROM waitlist ORDER BY created_at DESC LIMIT 100
    `) {
      entries.push({
        email: row.email,
        role: row.role,
        createdAt: row.created_at.toISOString(),
      });
    }
    return { entries };
  },
);
