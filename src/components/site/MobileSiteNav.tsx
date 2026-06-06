import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Heart,
  Menu,
  X,
  LayoutGrid,
  BarChart3,
  ClipboardCheck,
  Library,
  MessageSquare,
  Newspaper,
  EyeOff,
  LogIn,
  LayoutDashboard,
  LifeBuoy,
} from "lucide-react";

const NAV_LINKS = [
  { href: "#mission", label: "Mission", icon: Heart, external: true },
  { href: "#features", label: "Plattform", icon: LayoutGrid, external: true },
  { to: "/hilfe", label: "Hilfe & Anlaufstellen", icon: LifeBuoy },
  { to: "/transparenz", label: "Transparenz", icon: BarChart3 },
  { to: "/fall-check", label: "Fall-Check", icon: ClipboardCheck },
  { to: "/faelle", label: "Fallbibliothek", icon: Library },
  { to: "/forum", label: "Forum", icon: MessageSquare },
  { to: "/blog", label: "Blog", icon: Newspaper },
  { to: "/dunkelziffer", label: "Dunkelziffer", icon: EyeOff },
] as const;

export function MobileSiteNav() {
  const [open, setOpen] = useState(false);
  const [storedUser, setStoredUser] = useState<{ displayName: string } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ks_user");
      if (raw) setStoredUser(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-background/80 backdrop-blur-sm"
        aria-expanded={open}
        aria-controls="mobile-site-nav"
        aria-label="Menü öffnen"
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-background" id="mobile-site-nav" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="flex items-center justify-between border-b border-border px-4 py-4">
            <Link to="/" className="flex items-center gap-2 font-serif text-lg" onClick={() => setOpen(false)}>
              <Heart className="h-5 w-5 text-accent" aria-hidden />
              KinderStimme
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg"
              aria-label="Menü schließen"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-4">
            <Link
              to="/hilfe"
              onClick={() => setOpen(false)}
              className="mb-4 flex min-h-12 items-center gap-3 rounded-xl border border-accent/30 bg-accent/10 px-4 text-sm font-medium"
            >
              <LifeBuoy className="h-5 w-5 text-accent" aria-hidden />
              Hilfe & Anlaufstellen — Sofort unterstützt
            </Link>
            <ul className="space-y-1">
              {NAV_LINKS.map((item) => (
                <li key={item.label}>
                  {"to" in item ? (
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 items-center gap-3 rounded-lg px-3 text-base text-foreground/90 hover:bg-secondary/60"
                    >
                      <item.icon className="h-5 w-5 shrink-0 opacity-70" aria-hidden />
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 items-center gap-3 rounded-lg px-3 text-base text-foreground/90 hover:bg-secondary/60"
                    >
                      <item.icon className="h-5 w-5 shrink-0 opacity-70" aria-hidden />
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
              {storedUser && (
                <li>
                  <Link
                    to="/app"
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center gap-3 rounded-lg px-3 font-medium text-accent"
                  >
                    <LayoutDashboard className="h-5 w-5" aria-hidden />
                    Mein Fall-Dashboard
                  </Link>
                </li>
              )}
            </ul>
          </nav>

          <div className="border-t border-border p-4">
            {storedUser ? (
              <Link
                to="/app"
                onClick={() => setOpen(false)}
                className="flex min-h-12 w-full items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-accent-foreground"
              >
                Zum Dashboard
              </Link>
            ) : (
              <Link
                to="/app/login"
                onClick={() => setOpen(false)}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background"
              >
                <LogIn className="h-4 w-4" aria-hidden />
                Anmelden
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
