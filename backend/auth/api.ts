import { api } from "encore.dev/api";
import { db, type UserRole } from "../shared/db";

interface RegisterRequest {
  email: string;
  displayName: string;
  role: UserRole;
}

interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
}

export const register = api(
  { expose: true, method: "POST", path: "/auth/register" },
  async (req: RegisterRequest): Promise<AuthUser> => {
    const row = await db.queryRow<{
      id: string;
      email: string;
      display_name: string;
      role: UserRole;
    }>`
      INSERT INTO users (email, display_name, role)
      VALUES (${req.email}, ${req.displayName}, ${req.role})
      ON CONFLICT (email) DO UPDATE SET display_name = EXCLUDED.display_name
      RETURNING id, email, display_name, role
    `;
    return {
      id: row!.id,
      email: row!.email,
      displayName: row!.display_name,
      role: row!.role,
    };
  },
);

interface LoginRequest {
  email: string;
}

interface LoginResponse {
  found: boolean;
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
}

export const login = api(
  { expose: true, method: "POST", path: "/auth/login" },
  async (req: LoginRequest): Promise<LoginResponse> => {
    const row = await db.queryRow<{
      id: string;
      email: string;
      display_name: string;
      role: UserRole;
    }>`
      SELECT id, email, display_name, role FROM users WHERE email = ${req.email}
    `;
    if (!row) {
      return { found: false, id: "", email: req.email, displayName: "", role: "parent" };
    }
    return {
      found: true,
      id: row.id,
      email: row.email,
      displayName: row.display_name,
      role: row.role,
    };
  },
);

export const getAuthorityUsers = api(
  { expose: true, method: "GET", path: "/auth/authorities" },
  async (): Promise<{ users: AuthUser[] }> => {
    const users: AuthUser[] = [];
    for await (const row of db.query<{
      id: string;
      email: string;
      display_name: string;
      role: UserRole;
    }>`
      SELECT id, email, display_name, role FROM users
      WHERE role IN ('youth_office', 'court', 'lawyer')
      ORDER BY created_at DESC
    `) {
      users.push({
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        role: row.role,
      });
    }
    return { users };
  },
);
