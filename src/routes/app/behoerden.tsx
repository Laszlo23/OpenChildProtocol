import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/app-context";

export const Route = createFileRoute("/app/behoerden")({
  component: BehoerdenPage,
});

function BehoerdenPage() {
  const { user } = useApp();
  const [authorities, setAuthorities] = useState<{ email: string; displayName: string; role: string }[]>([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_ENCORE_API_URL ?? "http://localhost:4000"}/auth/authorities`)
      .then((r) => r.json())
      .then((d) => setAuthorities(d.users ?? []))
      .catch(() => {});
  }, []);

  if (!user || !["youth_office", "court", "lawyer", "admin"].includes(user.role)) {
    return (
      <div>
        <h1 className="display text-3xl">Behördenportal</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Zugang für Jugendämter, Gerichte und Anwält:innen.{" "}
          <Link to="/app/login" className="underline">Mit Behörden-Account anmelden</Link>
        </p>
        <ul className="mt-8 space-y-4 text-sm">
          <li>✓ Strukturierte Akten statt E-Mail-Chaos</li>
          <li>✓ Automatische Fristenübersicht</li>
          <li>✓ Dokumentenhistorie mit Vertrauens-Score</li>
          <li>✓ Digitale Signatur (eIDAS-ready)</li>
        </ul>
      </div>
    );
  }

  return (
    <div>
      <h1 className="display text-3xl">Behördenportal</h1>
      <p className="mt-2 text-sm text-muted-foreground">Willkommen, {user.displayName}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link to="/app/vault" className="rounded-xl border border-border p-6 hover:bg-secondary/30">
          <p className="font-serif text-lg">Akten & Vault</p>
          <p className="mt-1 text-xs text-muted-foreground">Verifizierte Dokumente einsehen</p>
        </Link>
        <Link to="/app/board" className="rounded-xl border border-border p-6 hover:bg-secondary/30">
          <p className="font-serif text-lg">Kommunikation</p>
          <p className="mt-1 text-xs text-muted-foreground">Familienboard & Protokolle</p>
        </Link>
      </div>

      {authorities.length > 0 && (
        <div className="mt-8">
          <h2 className="font-serif text-xl">Registrierte Fachkräfte</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {authorities.map((a) => (
              <li key={a.email} className="text-muted-foreground">
                {a.displayName} · {a.role}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
