import { api, APIError } from "encore.dev/api";
import { secret } from "encore.dev/config";
import { db, type UserRole } from "../shared/db";

const pinataJwt = secret("PinataJWT");
const pinataGateway = secret("PinataGateway");

interface RegisterDocumentRequest {
  caseId: string;
  userId: string;
  sourceRole: UserRole;
  cid: string;
  contentHash: string;
  docType: string;
  fileName: string;
  verificationStatus?: string;
}

interface TrustScore {
  hashVerified: boolean;
  sourceRole: UserRole;
  verificationStatus: string;
  uploadedAt: string;
}

interface DocumentResponse {
  id: string;
  caseId: string;
  cid: string;
  contentHash: string;
  docType: string;
  fileName: string;
  sourceRole: UserRole;
  verificationStatus: string;
  anchorStatus: string;
  trustScore: TrustScore;
  createdAt: string;
}

interface ListDocumentsResponse {
  documents: DocumentResponse[];
}

export const registerDocument = api(
  { expose: true, method: "POST", path: "/vault/documents" },
  async (req: RegisterDocumentRequest): Promise<DocumentResponse> => {
    const verificationStatus = req.verificationStatus ?? "unverified";
    const row = await db.queryRow<{
      id: string;
      case_id: string;
      cid: string;
      content_hash: string;
      doc_type: string;
      file_name: string;
      source_role: UserRole;
      verification_status: string;
      anchor_status: string;
      created_at: Date;
    }>`
      INSERT INTO documents (case_id, cid, content_hash, doc_type, file_name, uploaded_by, source_role, verification_status)
      VALUES (${req.caseId}, ${req.cid}, ${req.contentHash}, ${req.docType}, ${req.fileName}, ${req.userId}, ${req.sourceRole}, ${verificationStatus})
      RETURNING id, case_id, cid, content_hash, doc_type, file_name, source_role, verification_status, anchor_status, created_at
    `;

    await db.exec`
      INSERT INTO case_events (case_id, event_type, title, body, occurred_at, created_by)
      VALUES (${req.caseId}, 'document_upload', ${req.fileName}, ${req.docType}, NOW(), ${req.userId})
    `;

    return mapDocument(row!);
  },
);

export const listDocuments = api(
  { expose: true, method: "GET", path: "/vault/documents/:caseId" },
  async ({ caseId }: { caseId: string }): Promise<ListDocumentsResponse> => {
    const documents: DocumentResponse[] = [];
    for await (const row of db.query<{
      id: string;
      case_id: string;
      cid: string;
      content_hash: string;
      doc_type: string;
      file_name: string;
      source_role: UserRole;
      verification_status: string;
      anchor_status: string;
      created_at: Date;
    }>`
      SELECT id, case_id, cid, content_hash, doc_type, file_name, source_role, verification_status, anchor_status, created_at
      FROM documents WHERE case_id = ${caseId} ORDER BY created_at DESC
    `) {
      documents.push(mapDocument(row));
    }
    return { documents };
  },
);

interface DocumentDetailResponse {
  id: string;
  caseId: string;
  cid: string;
  contentHash: string;
  docType: string;
  fileName: string;
  sourceRole: UserRole;
  verificationStatus: string;
  anchorStatus: string;
  trustScore: TrustScore;
  createdAt: string;
  txHash?: string;
  anchoredAt?: string;
}

export const getDocument = api(
  { expose: true, method: "GET", path: "/vault/document/:docId" },
  async ({ docId }: { docId: string }): Promise<DocumentDetailResponse> => {
    const row = await db.queryRow<{
      id: string;
      case_id: string;
      cid: string;
      content_hash: string;
      doc_type: string;
      file_name: string;
      source_role: UserRole;
      verification_status: string;
      anchor_status: string;
      tx_hash: string | null;
      anchored_at: Date | null;
      created_at: Date;
    }>`
      SELECT id, case_id, cid, content_hash, doc_type, file_name, source_role, verification_status, anchor_status, tx_hash, anchored_at, created_at
      FROM documents WHERE id = ${docId}
    `;
    if (!row) throw APIError.notFound("document not found");
    const response: DocumentDetailResponse = mapDocument(row);
    if (row.tx_hash) response.txHash = row.tx_hash;
    if (row.anchored_at) response.anchoredAt = row.anchored_at.toISOString();
    return response;
  },
);

interface PinToIpfsRequest {
  encryptedBase64: string;
  fileName: string;
}

interface PinToIpfsResponse {
  cid: string;
  gatewayUrl: string;
}

/** Pin pre-encrypted ciphertext to IPFS via Pinata. */
export const pinToIpfs = api(
  { expose: true, method: "POST", path: "/vault/pin" },
  async (req: PinToIpfsRequest): Promise<PinToIpfsResponse> => {
    const jwt = pinataJwt();
    const gateway = pinataGateway() || "https://gateway.pinata.cloud/ipfs";

    if (!jwt) {
      // Dev fallback: generate deterministic pseudo-CID from content hash
      const encoder = new TextEncoder();
      const digest = await crypto.subtle.digest("SHA-256", encoder.encode(req.encryptedBase64));
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      const cid = `bafkdev${hex.slice(0, 52)}`;
      return { cid, gatewayUrl: `${gateway}/${cid}` };
    }

    const bytes = Uint8Array.from(atob(req.encryptedBase64), (c) => c.charCodeAt(0));
    const formData = new FormData();
    formData.append("file", new Blob([bytes]), req.fileName);
    formData.append(
      "pinataMetadata",
      JSON.stringify({ name: req.fileName, keyvalues: { encrypted: "true", app: "kinderstimme" } }),
    );

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}` },
      body: formData,
    });

    if (!res.ok) throw new Error(`Pinata error: ${res.status}`);
    const data = (await res.json()) as { IpfsHash: string };
    return { cid: data.IpfsHash, gatewayUrl: `${gateway}/${data.IpfsHash}` };
  },
);

interface PublishDocumentRequest {
  documentId: string;
  title: string;
  redactedCid: string;
  contentHash: string;
  piiTypes: string[];
  matchCount: number;
  caseProfileId?: string;
}

interface PublishDocumentResponse {
  publishedId: string;
  status: string;
}

export const publishDocument = api(
  { expose: true, method: "POST", path: "/vault/documents/publish" },
  async (req: PublishDocumentRequest): Promise<PublishDocumentResponse> => {
    const row = await db.queryRow<{ id: string }>`
      INSERT INTO published_documents (private_document_id, case_profile_id, title, redacted_cid, content_hash, status)
      VALUES (${req.documentId}, ${req.caseProfileId ?? null}, ${req.title}, ${req.redactedCid}, ${req.contentHash}, 'pending')
      RETURNING id
    `;

    await db.exec`
      INSERT INTO redaction_manifests (document_id, published_document_id, pii_types, match_count)
      VALUES (${req.documentId}, ${row!.id}, ${JSON.stringify(req.piiTypes)}::jsonb, ${req.matchCount})
    `;

    return { publishedId: row!.id, status: "pending" };
  },
);

function mapDocument(row: {
  id: string;
  case_id: string;
  cid: string;
  content_hash: string;
  doc_type: string;
  file_name: string;
  source_role: UserRole;
  verification_status: string;
  anchor_status: string;
  created_at: Date;
}): DocumentResponse {
  return {
    id: row.id,
    caseId: row.case_id,
    cid: row.cid,
    contentHash: row.content_hash,
    docType: row.doc_type,
    fileName: row.file_name,
    sourceRole: row.source_role,
    verificationStatus: row.verification_status,
    anchorStatus: row.anchor_status,
    trustScore: {
      hashVerified: row.anchor_status === "anchored",
      sourceRole: row.source_role,
      verificationStatus: row.verification_status,
      uploadedAt: row.created_at.toISOString(),
    },
    createdAt: row.created_at.toISOString(),
  };
}
