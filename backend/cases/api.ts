import { api } from "encore.dev/api";
import { db, type UserRole } from "../shared/db";

interface CreateCaseRequest {
  title: string;
  region?: string;
  userId: string;
  userRole: UserRole;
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
}

interface CaseResponse {
  id: string;
  title: string;
  region?: string;
  createdAt: string;
  childFullName?: string;
  caseNumber?: string;
}

interface TimelineEvent {
  id: string;
  type: string;
  title: string;
  body?: string;
  occurredAt: string;
}

interface TimelineResponse {
  events: TimelineEvent[];
}

export const create = api(
  { expose: true, method: "POST", path: "/cases" },
  async (req: CreateCaseRequest): Promise<CaseResponse> => {
    const row = await db.queryRow<{
      id: string;
      title: string;
      region: string | null;
      child_full_name: string | null;
      case_number: string | null;
      created_at: Date;
    }>`
      INSERT INTO cases (
        title, region, created_by, child_full_name, child_birth_date, guardian_full_name,
        guardian_address, guardian_postal_code, guardian_city, guardian_phone,
        case_number, court_name, court_address
      ) VALUES (
        ${req.title}, ${req.region ?? null}, ${req.userId}, ${req.childFullName},
        ${req.childBirthDate}::date, ${req.guardianFullName},
        ${req.guardianAddress ?? null}, ${req.guardianPostalCode ?? null},
        ${req.guardianCity ?? null}, ${req.guardianPhone ?? null},
        ${req.caseNumber ?? null}, ${req.courtName ?? null}, ${req.courtAddress ?? null}
      )
      RETURNING id, title, region, child_full_name, case_number, created_at
    `;
    await db.exec`
      INSERT INTO case_members (case_id, user_id, role)
      VALUES (${row!.id}, ${req.userId}, ${req.userRole})
    `;
    await db.exec`
      INSERT INTO case_events (case_id, event_type, title, body, occurred_at, created_by)
      VALUES (
        ${row!.id}, 'case_created', 'Fall-Stammdaten angelegt',
        ${`Kind: ${req.childFullName}, geb. ${req.childBirthDate}`}, NOW(), ${req.userId}
      )
    `;
    return {
      id: row!.id,
      title: row!.title,
      ...(row!.region ? { region: row!.region } : {}),
      ...(row!.child_full_name ? { childFullName: row!.child_full_name } : {}),
      ...(row!.case_number ? { caseNumber: row!.case_number } : {}),
      createdAt: row!.created_at.toISOString(),
    };
  },
);

export const list = api(
  { expose: true, method: "GET", path: "/cases/:userId" },
  async ({ userId }: { userId: string }): Promise<{ cases: CaseResponse[] }> => {
    const cases: CaseResponse[] = [];
    for await (const row of db.query<{
      id: string;
      title: string;
      region: string | null;
      created_at: Date;
    }>`
      SELECT c.id, c.title, c.region, c.created_at
      FROM cases c
      JOIN case_members m ON m.case_id = c.id
      WHERE m.user_id = ${userId}
      ORDER BY c.updated_at DESC
    `) {
      cases.push({
        id: row.id,
        title: row.title,
        ...(row.region ? { region: row.region } : {}),
        createdAt: row.created_at.toISOString(),
      });
    }
    return { cases };
  },
);

export const addMember = api(
  { expose: true, method: "POST", path: "/cases/:caseId/members" },
  async (req: {
    caseId: string;
    userId: string;
    role: UserRole;
  }): Promise<{ ok: boolean }> => {
    await db.exec`
      INSERT INTO case_members (case_id, user_id, role)
      VALUES (${req.caseId}, ${req.userId}, ${req.role})
      ON CONFLICT DO NOTHING
    `;
    return { ok: true };
  },
);

export const getTimeline = api(
  { expose: true, method: "GET", path: "/cases/:caseId/timeline" },
  async ({ caseId }: { caseId: string }): Promise<TimelineResponse> => {
    const events: TimelineEvent[] = [];
    for await (const row of db.query<{
      id: string;
      event_type: string;
      title: string;
      body: string | null;
      occurred_at: Date;
    }>`
      SELECT id, event_type, title, body, occurred_at FROM case_events
      WHERE case_id = ${caseId}
      ORDER BY occurred_at ASC
    `) {
      events.push({
        id: row.id,
        type: row.event_type,
        title: row.title,
        ...(row.body ? { body: row.body } : {}),
        occurredAt: row.occurred_at.toISOString(),
      });
    }
    return { events };
  },
);
