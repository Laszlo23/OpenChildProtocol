import { useState } from "react";
import { FileScan, Loader2 } from "lucide-react";
import { backend } from "@/lib/api/backend";
import {
  DIGITIZE_ACCEPT,
  digitalCopyFileName,
  fallbackDigitalCopy,
  fileToBase64,
  isDigitizeFile,
} from "@/lib/document-digitize";
import { localAddDocument } from "@/lib/local-auth";

interface DocumentDigitizeUploadProps {
  caseId: string;
  isLocal: boolean;
  onDone?: () => void;
}

export function DocumentDigitizeUpload({ caseId, isLocal, onDone }: DocumentDigitizeUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [hint, setHint] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [status, setStatus] = useState("");
  const [digitalCopy, setDigitalCopy] = useState("");
  const [working, setWorking] = useState(false);

  async function handleDigitize(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    if (!isDigitizeFile(file)) {
      setStatus("Bitte JPG, PNG oder PDF wählen.");
      return;
    }

    setWorking(true);
    setStatus("Agent erstellt digitale Abschrift…");
    setDigitalCopy("");

    try {
      let copy = "";
      let copyName = digitalCopyFileName(file.name);

      if (file.type.startsWith("image/")) {
        const base64 = await fileToBase64(file);
        try {
          const res = await backend.agent.digitize({
            fileName: file.name,
            mimeType: file.type,
            base64,
            textHint: hint || undefined,
          });
          copy = res.digitalCopy;
          copyName = res.fileName;
        } catch {
          copy = fallbackDigitalCopy(file, hint);
        }
      } else {
        try {
          const res = await backend.agent.digitize({
            fileName: file.name,
            mimeType: file.type,
            textHint: hint || `PDF-Dokument: ${file.name}. ${hint}`,
          });
          copy = res.digitalCopy;
          copyName = res.fileName;
        } catch {
          copy = fallbackDigitalCopy(file, hint);
        }
      }

      setDigitalCopy(copy);

      if (isLocal) {
        const hash = await shortHash(file.name + copy.slice(0, 200));
        localAddDocument({
          caseId,
          fileName: file.name,
          cid: `local-${hash.slice(0, 16)}`,
          anchorStatus: "pending",
          contentHash: hash,
          docType: file.type,
          digitalCopyText: copy,
        });
        localAddDocument({
          caseId,
          fileName: copyName,
          cid: `local-copy-${hash.slice(0, 12)}`,
          anchorStatus: "anchored",
          contentHash: await shortHash(copy),
          docType: "text/plain",
          digitalCopyText: copy,
        });
        setStatus(`Gespeichert: ${file.name} + digitale Abschrift. Original und Text im Vault.`);
        setFile(null);
        setHint("");
        onDone?.();
        return;
      }

      if (!passphrase) {
        setStatus("Digitale Abschrift erstellt — bitte Passphrase setzen und erneut speichern für IPFS.");
        setWorking(false);
        return;
      }

      setStatus("Vollständiger IPFS-Upload: Passphrase gesetzt — bitte unten „Verschlüsseln & speichern“ nutzen.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Digitalisierung fehlgeschlagen.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <form onSubmit={handleDigitize} className="space-y-4 rounded-xl border border-accent/25 bg-secondary/10 p-6">
      <div className="flex items-center gap-2">
        <FileScan className="h-5 w-5 text-accent" aria-hidden />
        <h2 className="font-serif text-lg">Erstes Dokument — JPG, PNG oder PDF</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Foto eines Briefes, Scan oder PDF hochladen. Der Agent erstellt eine lesbare digitale Abschrift — für Fristen, Aktenzeichen und Nachweis.
      </p>

      <input
        type="file"
        accept={DIGITIZE_ACCEPT}
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block w-full text-sm"
      />

      <textarea
        value={hint}
        onChange={(e) => setHint(e.target.value)}
        placeholder="Optional: Was steht ungefähr im Dokument? (beschleunigt die Abschrift)"
        rows={2}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
      />

      {!isLocal && (
        <input
          type="password"
          value={passphrase}
          onChange={(e) => setPassphrase(e.target.value)}
          placeholder="Passphrase für verschlüsselten Vault-Upload"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
        />
      )}

      <button
        type="submit"
        disabled={working || !file}
        className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground disabled:opacity-50"
      >
        {working ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {working ? "Wird digitalisiert…" : "Abschrift erstellen & sichern"}
      </button>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      {digitalCopy && (
        <div className="rounded-lg border border-border bg-background p-4">
          <p className="text-xs font-medium text-muted-foreground">Digitale Abschrift (Vorschau)</p>
          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap text-xs">{digitalCopy.slice(0, 2000)}</pre>
        </div>
      )}
    </form>
  );
}

async function shortHash(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
