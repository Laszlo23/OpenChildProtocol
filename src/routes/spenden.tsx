import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { backend } from "@/lib/api/backend";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/spenden")({
  component: SpendenPage,
});

function SpendenPage() {
  const [wallets, setWallets] = useState<{ chain: string; symbol: string; address: string; purpose: string }[]>([]);
  const [pools, setPools] = useState<{ name: string; description: string }[]>([]);
  const [treasury, setTreasury] = useState<string | null>(null);

  useEffect(() => {
    backend.funding.wallets().then((r) => {
      setWallets(r.wallets);
      setTreasury(r.treasury);
    }).catch(() => {});
    backend.funding.pools().then((r) => setPools(r.pools)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground">← Startseite</Link>
        <h1 className="display mt-6 text-4xl">Community Funding</h1>
        <p className="mt-2 text-muted-foreground">
          Spenden für Anwälte, Gutachten, Psychologen und Plattformbetrieb — optional transparent on-chain.
        </p>

        {treasury && (
          <div className="mt-8 rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm">
            <p className="font-medium">Gnosis Safe Treasury</p>
            <p className="mt-1 break-all font-mono text-xs">{treasury}</p>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {wallets.map((w) => (
            <div key={`${w.chain}-${w.symbol}`} className="rounded-xl border border-border p-4">
              <p className="font-medium">{w.chain} · {w.symbol}</p>
              <p className="mt-1 break-all font-mono text-xs text-muted-foreground">{w.address}</p>
              <p className="mt-2 text-xs text-muted-foreground">{w.purpose}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-12 font-serif text-2xl">Spendentöpfe</h2>
        <ul className="mt-4 space-y-3">
          {pools.map((p) => (
            <li key={p.name} className="rounded-lg border border-border px-4 py-3 text-sm">
              <span className="font-medium">{p.name}</span> — {p.description}
            </li>
          ))}
        </ul>

        <p className="mt-8 text-xs text-muted-foreground">
          Spenden-Wallets sind von Fall-Identitäten getrennt. Kein Link zwischen Spender und Akten.
        </p>
      </main>
      <Footer />
    </div>
  );
}
