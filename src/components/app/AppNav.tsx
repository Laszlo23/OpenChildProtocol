import { Link, useRouterState } from "@tanstack/react-router";
import {
  Heart,
  Lock,
  Bot,
  Users,
  Building2,
  LayoutDashboard,
  BookHeart,
  LifeBuoy,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import { AppNavIconLink } from "@/components/nav/IconNavLink";
import { AppBottomNav } from "@/components/app/AppBottomNav";

export function AppNav() {
  const { user, logout } = useApp();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 md:gap-4 md:px-10">
          <Link to="/app" className="flex shrink-0 items-center gap-2 font-serif text-base md:text-lg">
            <Heart className="h-5 w-5 text-accent" aria-hidden />
            <span className="hidden xs:inline">KinderStimme</span>
            <span className="text-muted-foreground">App</span>
          </Link>

          <nav className="hidden flex-1 items-center justify-center gap-1 md:flex md:gap-2" aria-label="App Bereiche">
            <AppNavIconLink to="/app" icon={LayoutDashboard} label="Dashboard" active={pathname === "/app"} />
            <AppNavIconLink to="/app/vault" icon={Lock} label="Vault" active={pathname.startsWith("/app/vault")} />
            <AppNavIconLink to="/app/agent" icon={Bot} label="Agent" active={pathname === "/app/agent"} />
            <AppNavIconLink to="/app/board" icon={Users} label="Board" active={pathname === "/app/board"} />
            <AppNavIconLink to="/app/memos" icon={BookHeart} label="Memos" active={pathname === "/app/memos"} />
            <AppNavIconLink to="/app/behoerden" icon={Building2} label="Behörden" active={pathname === "/app/behoerden"} />
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/hilfe"
              className="hidden min-h-9 items-center gap-1.5 rounded-full border border-accent/30 bg-accent/5 px-3 text-xs font-medium text-accent sm:inline-flex md:text-sm"
              title="Hilfe & Anlaufstellen"
            >
              <LifeBuoy className="h-4 w-4" aria-hidden />
              Hilfe
            </Link>
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="max-w-[7rem] truncate text-sm text-muted-foreground hover:text-foreground sm:max-w-none"
              >
                {user.displayName}
              </button>
            ) : (
              <Link to="/app/login" className="shrink-0 rounded-full bg-foreground px-4 py-2 text-sm text-background">
                Anmelden
              </Link>
            )}
          </div>
        </div>
      </header>
      <AppBottomNav />
    </>
  );
}
