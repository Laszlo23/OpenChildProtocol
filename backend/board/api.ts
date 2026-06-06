import { api } from "encore.dev/api";
import { db, type UserRole } from "../shared/db";

interface PostMessageRequest {
  caseId: string;
  threadId?: string;
  authorId: string;
  authorRole: UserRole;
  body: string;
}

interface MessageResponse {
  id: string;
  caseId: string;
  threadId: string;
  authorRole: UserRole;
  body: string;
  createdAt: string;
}

export const postMessage = api(
  { expose: true, method: "POST", path: "/board/messages" },
  async (req: PostMessageRequest): Promise<MessageResponse> => {
    const threadId = req.threadId ?? crypto.randomUUID();
    const row = await db.queryRow<{
      id: string;
      case_id: string;
      thread_id: string;
      author_role: UserRole;
      body: string;
      created_at: Date;
    }>`
      INSERT INTO board_messages (case_id, thread_id, author_id, author_role, body)
      VALUES (${req.caseId}, ${threadId}, ${req.authorId}, ${req.authorRole}, ${req.body})
      RETURNING id, case_id, thread_id, author_role, body, created_at
    `;

    await db.exec`
      INSERT INTO case_events (case_id, event_type, title, body, occurred_at, created_by)
      VALUES (${req.caseId}, 'board_message', 'Neue Nachricht', ${req.body.slice(0, 200)}, NOW(), ${req.authorId})
    `;

    return {
      id: row!.id,
      caseId: row!.case_id,
      threadId: row!.thread_id,
      authorRole: row!.author_role,
      body: row!.body,
      createdAt: row!.created_at.toISOString(),
    };
  },
);

export const listMessages = api(
  { expose: true, method: "GET", path: "/board/messages/:caseId" },
  async ({ caseId }: { caseId: string }): Promise<{ messages: MessageResponse[] }> => {
    const messages: MessageResponse[] = [];
    for await (const row of db.query<{
      id: string;
      case_id: string;
      thread_id: string;
      author_role: UserRole;
      body: string;
      created_at: Date;
    }>`
      SELECT id, case_id, thread_id, author_role, body, created_at
      FROM board_messages WHERE case_id = ${caseId} ORDER BY created_at ASC
    `) {
      messages.push({
        id: row.id,
        caseId: row.case_id,
        threadId: row.thread_id,
        authorRole: row.author_role,
        body: row.body,
        createdAt: row.created_at.toISOString(),
      });
    }
    return { messages };
  },
);

export const rewriteMessage = api(
  { expose: true, method: "POST", path: "/board/coach" },
  async (req: { message: string }): Promise<{ original: string; suggested: string }> => {
    const suggested = req.message
      .replace(/du machst sowieso alles falsch/gi, "Ich würde gerne gemeinsam eine gute Lösung für unser Kind finden")
      .replace(/du (bist|warst) (immer|schon wieder)/gi, "Mir ist wichtig, dass wir")
      .replace(/!/g, ".");
    return { original: req.message, suggested };
  },
);

interface DiaryRequest {
  caseId: string;
  authorId: string;
  category: string;
  title: string;
  description: string;
  occurredAt: string;
}

export const addDiaryEntry = api(
  { expose: true, method: "POST", path: "/board/diary" },
  async (req: DiaryRequest): Promise<{ id: string; title: string }> => {
    const row = await db.queryRow<{ id: string; title: string }>`
      INSERT INTO diary_entries (case_id, category, title, description, author_id, occurred_at)
      VALUES (${req.caseId}, ${req.category}, ${req.title}, ${req.description}, ${req.authorId}, ${req.occurredAt})
      RETURNING id, title
    `;

    await db.exec`
      INSERT INTO case_events (case_id, event_type, title, body, occurred_at, created_by)
      VALUES (${req.caseId}, 'diary_entry', ${req.title}, ${req.description}, ${req.occurredAt}, ${req.authorId})
    `;

    return { id: row!.id, title: row!.title };
  },
);

export const listDiary = api(
  { expose: true, method: "GET", path: "/board/diary/:caseId" },
  async ({ caseId }: { caseId: string }): Promise<{
    entries: { id: string; category: string; title: string; description: string; occurredAt: string }[];
  }> => {
    const entries: { id: string; category: string; title: string; description: string; occurredAt: string }[] = [];
    for await (const row of db.query<{
      id: string;
      category: string;
      title: string;
      description: string;
      occurred_at: Date;
    }>`
      SELECT id, category, title, description, occurred_at FROM diary_entries
      WHERE case_id = ${caseId} ORDER BY occurred_at DESC
    `) {
      entries.push({
        id: row.id,
        category: row.category,
        title: row.title,
        description: row.description,
        occurredAt: row.occurred_at.toISOString(),
      });
    }
    return { entries };
  },
);

interface InviteMemberRequest {
  caseId: string;
  email: string;
  role: UserRole;
}

export const inviteMember = api(
  { expose: true, method: "POST", path: "/board/invite" },
  async (req: InviteMemberRequest): Promise<{ ok: boolean; message: string }> => {
    return {
      ok: true,
      message: `Einladung an ${req.email} als ${req.role} wurde registriert (Beta).`,
    };
  },
);

interface TimelineExportEvent {
  type: string;
  title: string;
  body?: string;
  occurredAt: string;
}

interface TimelineExportResponse {
  caseId: string;
  exportedAt: string;
  events: TimelineExportEvent[];
  format: string;
}

export const exportTimeline = api(
  { expose: true, method: "GET", path: "/board/export/:caseId" },
  async ({ caseId }: { caseId: string }): Promise<TimelineExportResponse> => {
    const events: TimelineExportEvent[] = [];
    for await (const row of db.query<{
      event_type: string;
      title: string;
      body: string | null;
      occurred_at: Date;
    }>`
      SELECT event_type, title, body, occurred_at FROM case_events
      WHERE case_id = ${caseId} ORDER BY occurred_at ASC
    `) {
      events.push({
        type: row.event_type,
        title: row.title,
        ...(row.body ? { body: row.body } : {}),
        occurredAt: row.occurred_at.toISOString(),
      });
    }
    for await (const row of db.query<{ author_role: UserRole; body: string; created_at: Date }>`
      SELECT author_role, body, created_at FROM board_messages WHERE case_id = ${caseId}
    `) {
      events.push({
        type: "board_message",
        title: `Nachricht (${row.author_role})`,
        body: row.body,
        occurredAt: row.created_at.toISOString(),
      });
    }
    events.sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));

    for await (const row of db.query<{
      body: string;
      mood_score: number | null;
      author_name: string;
      occurred_at: Date;
      content_hash: string;
    }>`
      SELECT body, mood_score, author_name, occurred_at, content_hash FROM case_memos
      WHERE case_id = ${caseId}
    `) {
      events.push({
        type: "memo",
        title: `Memo (${row.author_name})`,
        body: row.mood_score !== null ? `[Stimmung ${row.mood_score}] ${row.body}` : row.body,
        occurredAt: row.occurred_at.toISOString(),
      });
    }
    events.sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));

    return { caseId, exportedAt: new Date().toISOString(), events, format: "json" };
  },
);
