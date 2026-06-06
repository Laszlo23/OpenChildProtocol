/** Offline/demo auth when Encore backend is unavailable. */

import type { MemoCreateInput } from "@/lib/case-memo";
import { buildMemoHashPayload, hashMemoPayload, normalizeMemo, type CaseMemo } from "@/lib/case-memo";

export interface LocalUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
  localOnly: true;
}

export interface LocalCase {
  id: string;
  title: string;
  region?: string;
  createdAt: string;
  childFullName?: string;
  childBirthDate?: string;
  guardianFullName?: string;
  guardianAddress?: string;
  guardianPostalCode?: string;
  guardianCity?: string;
  guardianPhone?: string;
  caseNumber?: string;
  courtName?: string;
  courtAddress?: string;
}

const USERS_KEY = "ks_local_users";
const CASES_PREFIX = "ks_local_cases_";
const MEMBERS_PREFIX = "ks_local_members_";

function readUsers(): Record<string, LocalUser> {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function writeUsers(users: Record<string, LocalUser>) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function localLogin(email: string, displayName: string, fixedId?: string): LocalUser {
  const normalized = email.trim().toLowerCase();
  const users = readUsers();
  const existing = users[normalized];
  if (existing) {
    if (displayName && existing.displayName !== displayName) {
      existing.displayName = displayName;
      users[normalized] = existing;
      writeUsers(users);
    }
    return existing;
  }
  const user: LocalUser = {
    id: fixedId ?? crypto.randomUUID(),
    email: normalized,
    displayName: displayName.trim() || normalized.split("@")[0] || "Elternteil",
    role: "parent",
    localOnly: true,
  };
  users[normalized] = user;
  writeUsers(users);
  return user;
}

export function localGetUserByEmail(email: string): LocalUser | null {
  return readUsers()[email.trim().toLowerCase()] ?? null;
}

export function localSetCases(userId: string, cases: LocalCase[]) {
  localStorage.setItem(`${CASES_PREFIX}${userId}`, JSON.stringify(cases));
}

export function isLocalUser(user: { localOnly?: boolean } | null): boolean {
  return user?.localOnly === true;
}

export function localListCases(userId: string): LocalCase[] {
  try {
    return JSON.parse(localStorage.getItem(`${CASES_PREFIX}${userId}`) ?? "[]");
  } catch {
    return [];
  }
}

export function localCreateCase(
  userId: string,
  master: {
    title: string;
    region?: string;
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
  },
): LocalCase {
  const cases = localListCases(userId);
  const c: LocalCase = {
    id: crypto.randomUUID(),
    title: master.title,
    region: master.region,
    createdAt: new Date().toISOString(),
    childFullName: master.childFullName,
    childBirthDate: master.childBirthDate,
    guardianFullName: master.guardianFullName,
    guardianAddress: master.guardianAddress,
    guardianPostalCode: master.guardianPostalCode,
    guardianCity: master.guardianCity,
    guardianPhone: master.guardianPhone,
    caseNumber: master.caseNumber,
    courtName: master.courtName,
    courtAddress: master.courtAddress,
  };
  cases.unshift(c);
  localStorage.setItem(`${CASES_PREFIX}${userId}`, JSON.stringify(cases));
  const members = localListMembers(c.id);
  members.push({ userId, role: "parent", displayName: "", email: "" });
  localSaveMembers(c.id, members);
  return c;
}

export interface LocalMember {
  userId: string;
  email: string;
  displayName: string;
  role: string;
}

export function localListMembers(caseId: string): LocalMember[] {
  try {
    return JSON.parse(localStorage.getItem(`${MEMBERS_PREFIX}${caseId}`) ?? "[]");
  } catch {
    return [];
  }
}

function localSaveMembers(caseId: string, members: LocalMember[]) {
  localStorage.setItem(`${MEMBERS_PREFIX}${caseId}`, JSON.stringify(members));
}

export interface LocalInvite {
  id: string;
  caseId: string;
  email: string;
  displayName: string;
  role: string;
  token: string;
  message?: string;
  status: "pending" | "accepted";
  createdAt: string;
}

const INVITES_KEY = "ks_local_invites";

function readInvites(): LocalInvite[] {
  try {
    return JSON.parse(localStorage.getItem(INVITES_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function writeInvites(invites: LocalInvite[]) {
  localStorage.setItem(INVITES_KEY, JSON.stringify(invites));
}

export function localInviteMember(
  caseId: string,
  email: string,
  displayName: string,
  role: string,
  message?: string,
): { token: string; inviteLink: string } {
  const token = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
  const invite: LocalInvite = {
    id: crypto.randomUUID(),
    caseId,
    email: email.trim().toLowerCase(),
    displayName: displayName.trim(),
    role,
    token,
    message,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  const invites = readInvites();
  invites.push(invite);
  writeInvites(invites);
  return { token, inviteLink: `/app/einladung/${token}` };
}

export function localGetInvite(token: string): LocalInvite | null {
  return readInvites().find((i) => i.token === token && i.status === "pending") ?? null;
}

export function localAcceptInvite(token: string, user: LocalUser): { caseId: string } | null {
  const invites = readInvites();
  const idx = invites.findIndex((i) => i.token === token && i.status === "pending");
  if (idx < 0) return null;
  const invite = invites[idx]!;
  if (invite.email !== user.email) return null;

  invite.status = "accepted";
  writeInvites(invites);

  const members = localListMembers(invite.caseId);
  if (!members.some((m) => m.userId === user.id)) {
    members.push({
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      role: invite.role,
    });
    localSaveMembers(invite.caseId, members);
  }

  const cases = localListCases(user.id);
  if (!cases.some((c) => c.id === invite.caseId)) {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(CASES_PREFIX)) continue;
      try {
        const list = JSON.parse(localStorage.getItem(key) ?? "[]") as LocalCase[];
        const shared = list.find((c) => c.id === invite.caseId);
        if (shared) {
          cases.push(shared);
          localStorage.setItem(`${CASES_PREFIX}${user.id}`, JSON.stringify(cases));
          break;
        }
      } catch {
        /* skip */
      }
    }
  }

  return { caseId: invite.caseId };
}

export function localListInvitesForCase(caseId: string): LocalInvite[] {
  return readInvites().filter((i) => i.caseId === caseId);
}

export function localGetCase(userId: string, caseId: string): LocalCase | null {
  return localListCases(userId).find((c) => c.id === caseId) ?? null;
}

export function localUpdateCase(userId: string, caseId: string, patch: Partial<LocalCase>): LocalCase | null {
  const cases = localListCases(userId);
  const idx = cases.findIndex((c) => c.id === caseId);
  if (idx < 0) return null;
  cases[idx] = { ...cases[idx]!, ...patch };
  localStorage.setItem(`${CASES_PREFIX}${userId}`, JSON.stringify(cases));
  return cases[idx]!;
}

const MEMOS_PREFIX = "ks_local_memos_";

export type LocalMemo = CaseMemo;

function readMemos(caseId: string): LocalMemo[] {
  try {
    const raw = JSON.parse(localStorage.getItem(`${MEMOS_PREFIX}${caseId}`) ?? "[]") as Partial<CaseMemo>[];
    return raw.map((m) =>
      normalizeMemo({
        id: m.id!,
        caseId: m.caseId ?? caseId,
        body: m.body ?? "",
        occurredAt: m.occurredAt ?? new Date().toISOString(),
        recordedAt: m.recordedAt ?? m.occurredAt ?? new Date().toISOString(),
        contentHash: m.contentHash ?? "",
        authorId: m.authorId ?? "",
        authorRole: m.authorRole ?? "parent",
        authorName: m.authorName ?? "",
        moodScore: m.moodScore ?? null,
        memoType: m.memoType,
        witnesses: m.witnesses,
        meta: m.meta,
      }),
    );
  } catch {
    return [];
  }
}

function writeMemos(caseId: string, memos: LocalMemo[]) {
  localStorage.setItem(`${MEMOS_PREFIX}${caseId}`, JSON.stringify(memos));
}

export function localListMemos(caseId: string): LocalMemo[] {
  return readMemos(caseId).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
}

export async function localCreateMemo(input: MemoCreateInput, recordedAtOverride?: string): Promise<LocalMemo> {
  const recordedAt = recordedAtOverride ?? new Date().toISOString();
  const contentHash = await hashMemoPayload(buildMemoHashPayload(input, recordedAt));
  const memo: LocalMemo = normalizeMemo({
    id: crypto.randomUUID(),
    caseId: input.caseId,
    body: input.body.trim(),
    moodScore: input.moodScore ?? null,
    memoType: input.memoType,
    witnesses: input.witnesses,
    meta: input.meta,
    authorId: input.authorId,
    authorRole: input.authorRole,
    authorName: input.authorName,
    occurredAt: input.occurredAt,
    recordedAt,
    contentHash,
  });
  const memos = readMemos(input.caseId);
  memos.unshift(memo);
  writeMemos(input.caseId, memos);
  return memo;
}

const DOCS_PREFIX = "ks_local_docs_";
const MESSAGES_PREFIX = "ks_local_messages_";
const TIMELINE_PREFIX = "ks_local_timeline_";

export interface LocalDocument {
  id: string;
  caseId: string;
  fileName: string;
  cid: string;
  anchorStatus: "pending" | "anchored" | "failed";
  contentHash: string;
  docType?: string;
  digitalCopyText?: string;
  createdAt: string;
}

export function localAddDocument(
  doc: Omit<LocalDocument, "id" | "createdAt"> & { id?: string },
): LocalDocument {
  const full: LocalDocument = {
    id: doc.id ?? crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...doc,
  };
  const list = localListDocuments(doc.caseId);
  list.unshift(full);
  localSetDocuments(doc.caseId, list);
  return full;
}

export interface LocalBoardMessage {
  id: string;
  caseId: string;
  authorId: string;
  authorRole: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface LocalTimelineEvent {
  id: string;
  caseId: string;
  eventType: string;
  title: string;
  body?: string;
  occurredAt: string;
}

export function localListDocuments(caseId: string): LocalDocument[] {
  try {
    return JSON.parse(localStorage.getItem(`${DOCS_PREFIX}${caseId}`) ?? "[]");
  } catch {
    return [];
  }
}

export function localSetDocuments(caseId: string, docs: LocalDocument[]) {
  localStorage.setItem(`${DOCS_PREFIX}${caseId}`, JSON.stringify(docs));
}

export function localListMessages(caseId: string): LocalBoardMessage[] {
  try {
    const list = JSON.parse(localStorage.getItem(`${MESSAGES_PREFIX}${caseId}`) ?? "[]") as LocalBoardMessage[];
    return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch {
    return [];
  }
}

export function localSetMessages(caseId: string, messages: LocalBoardMessage[]) {
  localStorage.setItem(`${MESSAGES_PREFIX}${caseId}`, JSON.stringify(messages));
}

export function localListTimelineEvents(caseId: string): LocalTimelineEvent[] {
  try {
    return JSON.parse(localStorage.getItem(`${TIMELINE_PREFIX}${caseId}`) ?? "[]");
  } catch {
    return [];
  }
}

export function localSetTimelineEvents(caseId: string, events: LocalTimelineEvent[]) {
  localStorage.setItem(`${TIMELINE_PREFIX}${caseId}`, JSON.stringify(events));
}

export function localSetMemos(caseId: string, memos: LocalMemo[]) {
  writeMemos(caseId, memos);
}

export function localSetMembers(caseId: string, members: LocalMember[]) {
  localSaveMembers(caseId, members);
}

export function localSetInvites(invites: LocalInvite[]) {
  writeInvites(invites);
}

export function isDemoSeeded(): boolean {
  return localStorage.getItem("ks_demo_seeded") === "true";
}

export function markDemoSeeded() {
  localStorage.setItem("ks_demo_seeded", "true");
}

export function localDashboardStats(caseId: string) {
  const docs = localListDocuments(caseId);
  return {
    docCount: docs.length,
    anchoredCount: docs.filter((d) => d.anchorStatus === "anchored").length,
    eventCount: localListTimelineEvents(caseId).length,
    messageCount: localListMessages(caseId).length,
  };
}
