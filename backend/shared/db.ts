import { SQLDatabase } from "encore.dev/storage/sqldb";

export const db = new SQLDatabase("kinderstimme", {
  migrations: "./migrations",
});

export type UserRole =
  | "parent"
  | "foster"
  | "youth_office"
  | "lawyer"
  | "psychologist"
  | "court"
  | "child"
  | "admin"
  | "supporter";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  createdAt: Date;
}

export interface CaseRecord {
  id: string;
  title: string;
  region: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CaseMember {
  caseId: string;
  userId: string;
  role: UserRole;
}

export interface DocumentRecord {
  id: string;
  caseId: string;
  cid: string;
  contentHash: string;
  docType: string;
  fileName: string;
  uploadedBy: string;
  sourceRole: UserRole;
  verificationStatus: string;
  anchorStatus: string;
  txHash: string | null;
  anchoredAt: Date | null;
  createdAt: Date;
}

export interface WaitlistEntry {
  id: string;
  email: string;
  role: string;
  createdAt: Date;
}

export interface BoardMessageRecord {
  id: string;
  caseId: string;
  threadId: string;
  authorId: string;
  authorRole: UserRole;
  body: string;
  createdAt: Date;
}

export interface DiaryEntryRecord {
  id: string;
  caseId: string;
  category: string;
  title: string;
  description: string;
  authorId: string;
  occurredAt: Date;
  createdAt: Date;
}

export interface KnowledgeArticle {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  createdAt: Date;
}

export interface StoryRecord {
  id: string;
  body: string;
  region: string | null;
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
}
