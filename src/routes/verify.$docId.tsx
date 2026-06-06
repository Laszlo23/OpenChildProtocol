import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { backend } from "@/lib/api/backend";

export const Route = createFileRoute("/verify/$docId")({
  component: VerifyPage,
});

function VerifyPage() {
  const { docId } = Route.useParams();
  const [data, setData] = useState<{
    documentId: string;
    contentHash: string;
    anchorStatus: string;
    txHash: string | null;
    chainId: number;
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    backend.anchor
      .verify(docId)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [docId]);

  return (
    <div className="min-h-screen bg-background px-6 py-32 text-foreground md:px-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="display text-3xl">Dokument-Verifizierung</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Blockchain-Nachweis: Dieses Dokument existierte in dieser Form zum Zeitpunkt des Ankers.
        </p>

        {error && <p className="mt-6 text-sm text-red-600">{error}</p>}

        {data && (
          <dl className="mt-8 space-y-4 rounded-xl border border-border p-6 text-sm">
            <div>
              <dt className="text-muted-foreground">Dokument-ID</dt>
              <dd className="font-mono text-xs">{data.documentId}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Content-Hash (SHA-256)</dt>
              <dd className="break-all font-mono text-xs">{data.contentHash}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Anker-Status</dt>
              <dd className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${data.anchorStatus === "anchored" ? "bg-green-500" : "bg-yellow-500"}`}
                />
                {data.anchorStatus}
              </dd>
            </div>
            {data.txHash && (
              <div>
                <dt className="text-muted-foreground">Transaktion (Base L2)</dt>
                <dd className="break-all font-mono text-xs">{data.txHash}</dd>
              </div>
            )}
            <div>
              <dt className="text-muted-foreground">Chain ID</dt>
              <dd>{data.chainId}</dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}
