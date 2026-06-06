export type CaseRole =
  | "parent"
  | "foster"
  | "youth_office"
  | "lawyer"
  | "psychologist"
  | "court"
  | "child";

export interface OcppCase {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  region?: string;
}

export interface OcppDocument {
  id: string;
  caseId: string;
  cid: string;
  contentHash: string;
  docType: string;
  uploadedBy: CaseRole;
  trustScore: TrustScore;
  anchorStatus: "pending" | "anchored" | "failed";
  anchoredAt?: string;
  txHash?: string;
  createdAt: string;
}

export interface TrustScore {
  hashVerified: boolean;
  sourceRole: CaseRole;
  verificationStatus: "original" | "copy" | "court_confirmed" | "lawyer_uploaded" | "unverified";
  uploadedAt: string;
}

export interface OcppEvent {
  id: string;
  caseId: string;
  type: "board_message" | "document_upload" | "diary_entry" | "memo" | "deadline" | "hearing";
  title: string;
  body?: string;
  occurredAt: string;
  createdBy: CaseRole;
}

export interface DiaryEntry {
  id: string;
  caseId: string;
  category: "sport" | "school" | "health" | "celebration" | "outing" | "other";
  title: string;
  description: string;
  occurredAt: string;
  createdBy: CaseRole;
}

export interface AnchorProof {
  documentId: string;
  contentHash: string;
  chainId: number;
  txHash: string;
  blockNumber: number;
  anchoredAt: string;
}

export interface BoardMessage {
  id: string;
  caseId: string;
  threadId: string;
  authorRole: CaseRole;
  body: string;
  attachmentDocIds?: string[];
  createdAt: string;
}

export type Bundesland =
  | "Wien"
  | "Niederösterreich"
  | "Oberösterreich"
  | "Steiermark"
  | "Tirol"
  | "Kärnten"
  | "Salzburg"
  | "Vorarlberg"
  | "Burgenland";

export interface CaseMasterData {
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
  region?: string;
}

export type PublicCaseTopic =
  | "obsorge"
  | "kontaktrecht"
  | "pflegefamilie"
  | "gutachten"
  | "kontaktabbruch"
  | "rekurs";

export type PublicCaseStatus = "laufend" | "abgeschlossen" | "entscheidung_geaendert" | "pending";

export interface ProcedureFact {
  bundesland: Bundesland;
  durationMonths?: number;
  contactBreak: boolean;
  childHeard: boolean;
  expertReport: boolean;
  decisionChanged: boolean;
  appealSuccessful: boolean;
  daysToFirstHearing?: number;
  daysToFirstContact?: number;
}

export interface ProcedureCheckResult {
  id: string;
  bundesland: Bundesland;
  transparencyScore: number;
  scoreBreakdown: { criterion: string; met: boolean; points: number }[];
  createdAt: string;
}

export interface PublicCaseProfile {
  slug: string;
  title: string;
  summary: string;
  bundesland: Bundesland;
  topic: PublicCaseTopic;
  durationMonths?: number;
  outcome?: string;
  childHeard: boolean;
  decisionChanged: boolean;
  status: PublicCaseStatus;
  facts: string[];
}

export interface PublishedDocument {
  id: string;
  title: string;
  redactedCid: string;
  contentHash: string;
  anchorStatus: "pending" | "anchored" | "failed";
  status: "pending" | "approved" | "rejected";
}

export interface AnonymousReport {
  bundesland: Bundesland;
  problemType: string;
  durationMonths?: number;
  childHeard?: boolean;
  contactBreak?: boolean;
  expertReport?: boolean;
  decisionCorrected?: boolean;
  description: string;
}

export interface TransparencyIndex {
  casesDocumented: number;
  avgDurationMonths?: number;
  contactBreakRate?: number;
  childHeardRate?: number;
  expertReportRate?: number;
  decisionChangedRate?: number;
  appealSuccessRate?: number;
  avgDaysToFirstHearing?: number;
  avgDaysToFirstContact?: number;
  kAnonymity: number;
  hasEnoughData: boolean;
  bundesland?: Bundesland;
}

export const OCPP_VERSION = "0.1.0";
export const K_ANONYMITY = 5;
