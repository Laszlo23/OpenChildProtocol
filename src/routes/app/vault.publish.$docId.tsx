import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { detectPii, redactPii, hashCiphertext } from "@kinderstimme/crypto";
import { useApp } from "@/lib/app-context";
import { backend } from "@/lib/api/backend";
import { RedactionPreview } from "@/components/transparency/RedactionPreview";
import { PiiHighlightList } from "@/components/transparency/PiiHighlightList";
import { AgentDisclaimer } from "@/components/transparency/AgentDisclaimer";

export const Route = createFileRoute("/app/vault/publish/$docId")({
  component: PublishPage,
});

function PublishPage() {
  const { docId } = Route.useParams();
  const { user } = useApp();
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("");
  const [publishing, setPublishing] = useState(false);

  const matches = text ? detectPii(text) : [];
  const redacted = text ? redactPii(text, matches) : "";
  const piiTypes = [...new Set(matches.map((m) => m.type))];

  async function handlePublish() {
    if (!user || !text || !title) {
      setStatus("Bitte Titel und Text eingeben.");
      return;
    }
    setPublishing(true);
    setStatus("Schwärze und registriere…");
    try {
      const enc = new TextEncoder().encode(redacted);
      const { hash } = await hashCiphertext(enc.buffer);
      const b64 = btoa(String.fromCharCode(...enc));
      const pin = await backend.vault.pin(b64, `${title}-redacted.txt`);
      const res = await backend.vault.publish({
        documentId: docId,
        title,
        redactedCid: pin.cid,
        contentHash: hash,
        piiTypes,
        matchCount: matches.length,
      });
      setStatus(`Veröffentlichung eingereicht (${res.status}). Moderation prüft die geschwärzte Version.`);
    } catch (err) {
      setStatus(`Fehler: ${err instanceof Error ? err.message : "Veröffentlichung fehlgeschlagen"}`);
    } finally {
      setPublishing(false);
    }
  }

  if (!user) {
    return (
      <p>
        <Link to="/app/login" className="underline">Anmelden</Link>, um Dokumente zu veröffentlichen.
      </p>
    );
  }

  return (
    <div>
      <Link to="/app/vault" className="text-sm text-muted-foreground">← Vault</Link>
      <h1 className="display mt-4 text-3xl">Dokument veröffentlichen</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Nur die geschwärzte Version wird öffentlich. Das Original bleibt verschlüsselt im Vault.
      </p>

      <div className="mt-8 space-y-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titel der geschwärzten Version"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Text einfügen (Phase 1: .txt oder kopierter Inhalt)"
          rows={8}
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
      </div>

      {matches.length > 0 && (
        <div className="mt-6">
          <PiiHighlightList matches={matches} />
          <div className="mt-6">
            <RedactionPreview original={text} redacted={redacted} />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handlePublish}
        disabled={publishing || !text || !title}
        className="mt-8 rounded-full bg-foreground px-6 py-3 text-sm text-background disabled:opacity-50"
      >
        {publishing ? "Wird verarbeitet…" : "Geschwärzte Version einreichen"}
      </button>

      {status && <p className="mt-4 text-sm text-muted-foreground">{status}</p>}

      <div className="mt-8">
        <AgentDisclaimer />
      </div>
    </div>
  );
}
