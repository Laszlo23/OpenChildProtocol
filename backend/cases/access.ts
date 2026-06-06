import { api, APIError } from "encore.dev/api";
import { db, type UserRole } from "../shared/db";

const SUPPORT_ROLES: UserRole[] = ["lawyer", "psychologist", "foster", "supporter"];

interface InviteRequest {
  caseId: string;
  email: string;
  displayName?: string;
  role: UserRole;
  invitedBy: string;
  personalMessage?: string;
}

interface InviteResponse {
  inviteId: string;
  inviteToken: string;
  invitePath: string;
  message: string;
}

interface MemberSummary {
  userId: string;
  email: string;
  displayName: string;
  role: UserRole;
}

interface PendingInvite {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: string;
  createdAt: string;
}

function generateToken(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 24);
}

export const inviteSupporter = api(
  { expose: true, method: "POST", path: "/cases/access/invite" },
  async (req: InviteRequest): Promise<InviteResponse> => {
    if (!SUPPORT_ROLES.includes(req.role)) {
      throw APIError.invalidArgument("unsupported role for invite");
    }

    const token = generateToken();
    const row = await db.queryRow<{ id: string }>`
      INSERT INTO case_invites (case_id, email, display_name, role, invited_by, invite_token, personal_message)
      VALUES (
        ${req.caseId}, ${req.email.toLowerCase()}, ${req.displayName ?? ""},
        ${req.role}, ${req.invitedBy}, ${token}, ${req.personalMessage ?? null}
      )
      RETURNING id
    `;

    return {
      inviteId: row!.id,
      inviteToken: token,
      invitePath: `/app/einladung/${token}`,
      message: `Einladung an ${req.email} wurde erstellt.`,
    };
  },
);

export const listMembers = api(
  { expose: true, method: "GET", path: "/cases/access/members/:caseId" },
  async ({ caseId }: { caseId: string }): Promise<{ members: MemberSummary[] }> => {
    const members: MemberSummary[] = [];
    for await (const row of db.query<{
      user_id: string;
      email: string;
      display_name: string;
      role: UserRole;
    }>`
      SELECT m.user_id, u.email, u.display_name, m.role
      FROM case_members m
      JOIN users u ON u.id = m.user_id
      WHERE m.case_id = ${caseId}
    `) {
      members.push({
        userId: row.user_id,
        email: row.email,
        displayName: row.display_name,
        role: row.role,
      });
    }
    return { members };
  },
);

export const listPendingInvites = api(
  { expose: true, method: "GET", path: "/cases/access/invites/:caseId" },
  async ({ caseId }: { caseId: string }): Promise<{ invites: PendingInvite[] }> => {
    const invites: PendingInvite[] = [];
    for await (const row of db.query<{
      id: string;
      email: string;
      display_name: string;
      role: UserRole;
      status: string;
      created_at: Date;
    }>`
      SELECT id, email, display_name, role, status, created_at
      FROM case_invites WHERE case_id = ${caseId} AND status = 'pending'
      ORDER BY created_at DESC
    `) {
      invites.push({
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        role: row.role,
        status: row.status,
        createdAt: row.created_at.toISOString(),
      });
    }
    return { invites };
  },
);

interface InvitePreview {
  valid: boolean;
  email: string;
  displayName: string;
  role: UserRole;
  caseTitle: string;
  personalMessage?: string;
}

export const getInvite = api(
  { expose: true, method: "GET", path: "/cases/access/invite/:token" },
  async ({ token }: { token: string }): Promise<InvitePreview> => {
    const row = await db.queryRow<{
      email: string;
      display_name: string;
      role: UserRole;
      personal_message: string | null;
      title: string;
    }>`
      SELECT i.email, i.display_name, i.role, i.personal_message, c.title
      FROM case_invites i
      JOIN cases c ON c.id = i.case_id
      WHERE i.invite_token = ${token} AND i.status = 'pending'
    `;
    if (!row) {
      return { valid: false, email: "", displayName: "", role: "supporter", caseTitle: "" };
    }
    return {
      valid: true,
      email: row.email,
      displayName: row.display_name,
      role: row.role,
      caseTitle: row.title,
      ...(row.personal_message ? { personalMessage: row.personal_message } : {}),
    };
  },
);

export const acceptInvite = api(
  { expose: true, method: "POST", path: "/cases/access/accept" },
  async (req: { token: string; userId: string; email: string }): Promise<{ caseId: string; ok: boolean }> => {
    const invite = await db.queryRow<{ id: string; case_id: string; email: string; role: UserRole }>`
      SELECT id, case_id, email, role FROM case_invites
      WHERE invite_token = ${req.token} AND status = 'pending'
    `;
    if (!invite) throw APIError.notFound("invite not found");
    if (invite.email.toLowerCase() !== req.email.toLowerCase()) {
      throw APIError.permissionDenied("invite email does not match");
    }

    await db.exec`
      INSERT INTO case_members (case_id, user_id, role)
      VALUES (${invite.case_id}, ${req.userId}, ${invite.role})
      ON CONFLICT (case_id, user_id) DO UPDATE SET role = EXCLUDED.role
    `;

    await db.exec`
      UPDATE case_invites SET status = 'accepted', accepted_at = NOW() WHERE id = ${invite.id}
    `;

    return { caseId: invite.case_id, ok: true };
  },
);
