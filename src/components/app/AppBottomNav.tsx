import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Lock,
  Bot,
  BookHeart,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PRIMARY_TABS = [
  { to: "/app", label: "Home", icon: LayoutDashboard, match: (p: string) => p === "/app" },
  { to: "/app/vault", label: "Vault", icon: Lock, match: (p: string) => p.startsWith("/app/vault") },
  { to: "/app/agent", label: "Agent", icon: Bot, match: (p: string) => p === "/app/agent" },
  { to: "/app/memos", label: "Memos", icon: BookHeart, match: (p: string) => p === "/app/memos" },
] as const;

export function AppBottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const moreActive =
    pathname.startsWith("/app/board") ||
    pathname.startsWith("/app/behoerden") ||
    pathname === "/app/login";

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
      aria-label="App Navigation"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around">
        {PRIMARY_TABS.map((tab) => {
          const active = tab.match(pathname);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={cn(
                "flex min-h-[3.25rem] min-w-[4rem] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-2 text-[10px] font-medium transition",
                active ? "text-accent" : "text-muted-foreground",
              )}
            >
              <tab.icon className="h-5 w-5" aria-hidden />
              {tab.label}
            </Link>
          );
        })}
        <Link
          to="/app/board"
          className={cn(
            "flex min-h-[3.25rem] min-w-[4rem] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-2 text-[10px] font-medium transition",
            moreActive ? "text-accent" : "text-muted-foreground",
          )}
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden />
          Mehr
        </Link>
      </div>
    </nav>
  );
}
