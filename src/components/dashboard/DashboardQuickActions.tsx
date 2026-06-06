import { Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Lock,
  Bot,
  Users,
  Scale,
  ClipboardCheck,
  BookOpen,
  BookHeart,
} from "lucide-react";

const ACTIONS = [
  { to: "/app/memos", icon: BookHeart, label: "Memo erfassen", desc: "Stimmung & Beobachtung" },
  { to: "/app/vault", icon: Lock, label: "Dokument sichern", desc: "Verschlüsselt & nachweisbar" },
  { to: "/app/agent", icon: Bot, label: "Agent fragen", desc: "Fristen & Schreiben" },
  { to: "/app/board", icon: Users, label: "Board", desc: "Sachlich kommunizieren" },
  { to: "/fall-check", icon: ClipboardCheck, label: "Fall-Check", desc: "Transparenz prüfen" },
  { to: "/transparenz", icon: Scale, label: "Transparenz", desc: "Strukturelle Daten" },
  { to: "/wissen", icon: BookOpen, label: "Wissen", desc: "Rechte verstehen" },
] as const;

export function DashboardQuickActions() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ACTIONS.map((a) => (
        <Link
          key={a.to}
          to={a.to}
          className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 transition hover:border-accent/40 hover:bg-accent/5"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
            <a.icon className="h-5 w-5 text-accent" aria-hidden />
          </span>
          <span>
            <span className="block text-sm font-medium">{a.label}</span>
            <span className="block text-xs text-muted-foreground">{a.desc}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function DashboardHeader({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-3">
      <LayoutDashboard className="h-8 w-8 text-accent" aria-hidden />
      <div>
        <h1 className="display text-3xl">Willkommen, {name}</h1>
        <p className="text-sm text-muted-foreground">
          Ihr Fall-Dashboard — organisiert, nachvollziehbar, für Ihr Kind.
        </p>
      </div>
    </div>
  );
}
