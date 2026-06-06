import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  encryptFile,
  hashCiphertext,
  detectPii,
  redactPii,
  packEncryptedBlob,
  bufferToBase64,
} from "@kinderstimme/crypto";
import { useApp, isLocalUser } from "@/lib/app-context";
import { backend } from "@/lib/api/backend";
import { localCreateCase, localGetCase, localUpdateCase, localListDocuments } from "@/lib/local-auth";
import { DocumentDigitizeUpload } from "@/components/vault/DocumentDigitizeUpload";
import { CaseMasterForm } from "@/components/vault/CaseMasterForm";
import { CaseStammdatenCard } from "@/components/vault/CaseStammdatenCard";
import { EMPTY_MASTER, type CaseMasterFormState } from "@/lib/case-master";

export const Route = createFileRoute("/app/vault")({
  component: VaultPage,
});

function masterFromLocal(c: ReturnType<typeof localGetCase>): CaseMasterFormState {
  if (!c) return { ...EMPTY_MASTER };
  return {
    title: c.title,
    childFullName: c.childFullName ?? "",
    childBirthDate: c.childBirthDate ?? "",
    guardianFullName: c.guardianFullName ?? "",
    guardianAddress: c.guardianAddress ?? "",
    guardianPostalCode: c.guardianPostalCode ?? "",
    guardianCity: c.guardianCity ?? "",
    guardianPhone: c.guardianPhone ?? "",
    caseNumber: c.caseNumber ?? "",
    courtName: c.courtName ?? "",
    courtAddress: c.courtAddress ?? "",
    region: c.region ?? "Wien",
  };
}

function VaultPage() {
  const { user, activeCaseId, setActiveCaseId } = useApp();
  const [passphrase, setPassphrase] = useState("");
  const [master, setMaster] = useState<CaseMasterFormState>({ ...EMPTY_MASTER });
  const [editingMaster, setEditingMaster] = useState(false);
  const [creating, setCreating] = useState(false);
  const [documents, setDocuments] = useState<
    { id: string; fileName: string; cid: string; anchorStatus: string; contentHash: string }[]
  >([]);
  const [piiPreview, setPiiPreview] = useState("");
  const [piiMatches, setPiiMatches] = useState<{ type: string; text: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [docRefresh, setDocRefresh] = useState(0);

  useEffect(() => {
    if (user && !activeCaseId) {
      setMaster((m) => ({ ...m, guardianFullName: m.guardianFullName || user.displayName }));
    }
  }, [user, activeCaseId]);

  useEffect(() => {
    if (!user || !activeCaseId) return;

    if (isLocalUser(user)) {
      const c = localGetCase(user.id, activeCaseId);
      setMaster(masterFromLocal(c));
      setDocuments(
        localListDocuments(activeCaseId).map((d) => ({
          id: d.id,
          fileName: d.fileName,
          cid: d.cid,
          anchorStatus: d.anchorStatus,
          contentHash: d.contentHash,
        })),
      );
      setEditingMaster(false);
      return;
    }

    backend.cases
      .getMasterData(activeCaseId)
      .then((d) => {
        setMaster({
          title: d.title,
          childFullName: d.childFullName,
          childBirthDate: d.childBirthDate,
          guardianFullName: d.guardianFullName,
          guardianAddress: d.guardianAddress ?? "",
          guardianPostalCode: d.guardianPostalCode ?? "",
          guardianCity: d.guardianCity ?? "",
          guardianPhone: d.guardianPhone ?? "",
          caseNumber: d.caseNumber ?? "",
          courtName: d.courtName ?? "",
          courtAddress: d.courtAddress ?? "",
          region: d.region ?? "Wien",
        });
        setEditingMaster(!d.complete);
      })
      .catch(() => {
        const c = localGetCase(user.id, activeCaseId);
        if (c) setMaster(masterFromLocal(c));
      });

    backend.vault.list(activeCaseId).then((r) => setDocuments(r.documents as typeof documents)).catch(() => {});
  }, [user, activeCaseId, docRefresh]);

  async function createCase() {
    if (!user || !master.title.trim() || !master.childFullName.trim() || !master.childBirthDate || !master.guardianFullName.trim()) {
      setStatus("Bitte Kind, Geburtsdatum, Ihren Namen und Falltitel ausfüllen.");
      return;
    }
    setCreating(true);
    setStatus("");
    const payload = {
      title: master.title,
      region: master.region,
      childFullName: master.childFullName,
      childBirthDate: master.childBirthDate,
      guardianFullName: master.guardianFullName,
      guardianAddress: master.guardianAddress || undefined,
      guardianPostalCode: master.guardianPostalCode || undefined,
      guardianCity: master.guardianCity || undefined,
      guardianPhone: master.guardianPhone || undefined,
      caseNumber: master.caseNumber || undefined,
      courtName: master.courtName || undefined,
      courtAddress: master.courtAddress || undefined,
    };

    if (isLocalUser(user)) {
      const c = localCreateCase(user.id, payload);
      setActiveCaseId(c.id);
      setStatus(`Fall für ${master.childFullName} angelegt. Stammdaten sind für alle Schreiben gespeichert.`);
      setCreating(false);
      return;
    }

    try {
      const c = await backend.cases.create({
        ...payload,
        userId: user.id,
        userRole: user.role,
      });
      setActiveCaseId(c.id);
      setStatus(`Fall für ${master.childFullName} angelegt. Stammdaten sind für alle Schreiben gespeichert.`);
    } catch {
      const c = localCreateCase(user.id, payload);
      setActiveCaseId(c.id);
      setStatus(`Fall lokal angelegt (Demo-Modus). Stammdaten gespeichert.`);
    } finally {
      setCreating(false);
    }
  }

  async function saveMaster() {
    if (!user || !activeCaseId) return;
    setCreating(true);
    if (isLocalUser(user)) {
      localUpdateCase(user.id, activeCaseId, {
        title: master.title,
        region: master.region,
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
      });
      setEditingMaster(false);
      setStatus("Stammdaten aktualisiert.");
      setCreating(false);
      return;
    }
    try {
      await backend.cases.updateMasterData({ caseId: activeCaseId, ...master });
      setEditingMaster(false);
      setStatus("Stammdaten aktualisiert — der Agent nutzt sie automatisch.");
    } catch {
      localUpdateCase(user.id, activeCaseId, master);
      setEditingMaster(false);
      setStatus("Stammdaten lokal gespeichert.");
    } finally {
      setCreating(false);
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text().catch(() => "");
    if (text) {
      const matches = detectPii(text);
      setPiiMatches(matches);
      setPiiPreview(redactPii(text.slice(0, 500), matches));
    }
  }

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user || !activeCaseId || !passphrase) {
      setStatus("Bitte Fall anlegen, Passphrase setzen.");
      return;
    }
    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("file") as HTMLInputElement;
    const file = fileInput.files?.[0];
    if (!file) return;

    setUploading(true);
    setStatus("Verschlüssele und lade hoch…");
    try {
      const data = await file.arrayBuffer();
      const encrypted = await encryptFile(data, passphrase);
      const { hash } = await hashCiphertext(encrypted.ciphertext);
      const packed = packEncryptedBlob(encrypted);
      const b64 = bufferToBase64(packed.buffer);

      const pin = await backend.vault.pin(b64, file.name);
      const doc = await backend.vault.register({
        caseId: activeCaseId,
        userId: user.id,
        sourceRole: user.role,
        cid: pin.cid,
        contentHash: hash,
        docType: file.type || "document",
        fileName: file.name,
      });

      setDocuments((prev) => [
        {
          id: doc.id,
          fileName: file.name,
          cid: pin.cid,
          anchorStatus: "pending",
          contentHash: hash,
        },
        ...prev,
      ]);
      setStatus(`Dokument gespeichert. CID: ${pin.cid.slice(0, 16)}…`);
    } catch (err) {
      setStatus(`Fehler: ${err instanceof Error ? err.message : "Upload fehlgeschlagen"}`);
    } finally {
      setUploading(false);
    }
  }

  if (!user) {
    return (
      <p>
        Bitte <Link to="/app/login" className="underline">anmelden</Link>, um den Evidence Vault zu nutzen.
      </p>
    );
  }

  return (
    <div>
      <h1 className="display text-3xl">Evidence Vault</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Stammdaten einmal erfassen — Gerichtsschreiben, Rekurse und Beschwerden mit einem Klick vorbereiten. Immer mit dem Kind im Mittelpunkt.
      </p>

      {!activeCaseId && (
        <div className="mt-8 rounded-xl border border-border p-6 md:p-8">
          <h2 className="font-serif text-xl">Neuen Fall anlegen</h2>
          <div className="mt-6">
            <CaseMasterForm
              value={master}
              onChange={setMaster}
              onSubmit={createCase}
              submitting={creating}
            />
          </div>
        </div>
      )}

      {activeCaseId && (
        <>
          {editingMaster ? (
            <div className="mt-8 rounded-xl border border-border p-6">
              <CaseMasterForm
                value={master}
                onChange={setMaster}
                onSubmit={saveMaster}
                submitting={creating}
                submitLabel="Stammdaten speichern"
                showTitle
              />
              <button
                type="button"
                onClick={() => setEditingMaster(false)}
                className="mt-4 text-sm text-muted-foreground underline"
              >
                Abbrechen
              </button>
            </div>
          ) : (
            <div className="mt-8">
              <CaseStammdatenCard data={{ ...master, caseId: activeCaseId }} onEdit={() => setEditingMaster(true)} />
            </div>
          )}

          <div className="mt-8">
            <DocumentDigitizeUpload
              caseId={activeCaseId}
              isLocal={isLocalUser(user)}
              onDone={() => {
                setDocRefresh((n) => n + 1);
                if (isLocalUser(user)) {
                  setDocuments(
                    localListDocuments(activeCaseId).map((d) => ({
                      id: d.id,
                      fileName: d.fileName,
                      cid: d.cid,
                      anchorStatus: d.anchorStatus,
                      contentHash: d.contentHash,
                    })),
                  );
                }
              }}
            />
          </div>

          <form onSubmit={handleUpload} className="mt-8 space-y-4 rounded-xl border border-border p-6">
            <h2 className="font-serif text-lg">Weitere Dokumente (verschlüsselt)</h2>
            <div>
              <label className="text-sm font-medium">Verschlüsselungs-Passphrase (Zero-Knowledge)</label>
              <input
                type="password"
                required
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Dokument</label>
              <input name="file" type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={handleFileSelect} className="mt-1 block w-full text-sm" />
            </div>
            {piiMatches.length > 0 && (
              <div className="rounded-lg bg-accent/10 p-4 text-sm">
                <p className="font-medium">{piiMatches.length} personenbezogene Daten erkannt</p>
                <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap text-xs">{piiPreview}</pre>
              </div>
            )}
            <button
              type="submit"
              disabled={uploading}
              className="rounded-full bg-foreground px-6 py-2.5 text-sm text-background disabled:opacity-50"
            >
              {uploading ? "Wird hochgeladen…" : "Verschlüsseln & auf IPFS speichern"}
            </button>
          </form>
        </>
      )}

      {status && <p className="mt-4 text-sm text-muted-foreground">{status}</p>}

      {documents.length > 0 && (
        <ul className="mt-8 space-y-3">
          {documents.map((d) => (
            <li key={d.id} className="flex items-center justify-between rounded-xl border border-border p-4">
              <div>
                <p className="font-medium">{d.fileName}</p>
                <p className="text-xs text-muted-foreground">CID: {d.cid.slice(0, 20)}…</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{d.anchorStatus}</span>
                <Link to="/verify/$docId" params={{ docId: d.id }} className="text-sm underline">
                  Verifizieren
                </Link>
                <Link to="/app/vault/publish/$docId" params={{ docId: d.id }} className="text-sm underline">
                  Veröffentlichen
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
