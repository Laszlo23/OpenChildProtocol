import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Heart,
  LayoutGrid,
  BarChart3,
  ClipboardCheck,
  Library,
  EyeOff,
  LogIn,
  LayoutDashboard,
  MessageSquare,
  Newspaper,
  LifeBuoy,
} from "lucide-react";
import { IconNavLink, IconAnchor } from "@/components/nav/IconNavLink";
import { MobileSiteNav } from "@/components/site/MobileSiteNav";

export function Nav() {
  const [storedUser, setStoredUser] = useState<{ displayName: string } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ks_user");
      if (raw) setStoredUser(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <header className="absolute top-0 left-0 right-0 z-30">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 md:px-10 md:py-8">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <Heart className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          <span className="truncate font-serif text-lg tracking-tight text-foreground sm:text-xl">
            KinderStimme <span className="text-muted-foreground">Austria</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm md:flex lg:gap-7">
          <IconAnchor href="#mission" icon={Heart}>Mission</IconAnchor>
          <IconAnchor href="#features" icon={LayoutGrid}>Plattform</IconAnchor>
          <IconNavLink to="/hilfe" icon={LifeBuoy}>Hilfe</IconNavLink>
          <IconNavLink to="/transparenz" icon={BarChart3}>Transparenz</IconNavLink>
          <IconNavLink to="/fall-check" icon={ClipboardCheck}>Fall-Check</IconNavLink>
          <IconNavLink to="/faelle" icon={Library}>Fallbibliothek</IconNavLink>
          <IconNavLink to="/forum" icon={MessageSquare}>Forum</IconNavLink>
          <IconNavLink to="/blog" icon={Newspaper}>Blog</IconNavLink>
          <IconNavLink to="/dunkelziffer" icon={EyeOff}>Dunkelziffer</IconNavLink>
          {storedUser ? (
            <IconNavLink to="/app" icon={LayoutDashboard} className="font-medium text-accent">
              Mein Fall
            </IconNavLink>
          ) : null}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {storedUser ? (
            <Link
              to="/app"
              className="hidden rounded-full border border-accent/30 bg-accent/10 px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-accent/20 md:inline-block"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              to="/app/login"
              className="hidden items-center gap-2 rounded-full border border-foreground/15 bg-foreground px-4 py-2.5 text-sm font-medium text-background transition hover:bg-foreground/90 md:inline-flex"
            >
              <LogIn className="h-4 w-4" aria-hidden />
              Anmelden
            </Link>
          )}
          <MobileSiteNav />
        </div>
      </div>
    </header>
  );
}
