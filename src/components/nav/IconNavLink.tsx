import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface IconNavLinkProps {
  to: string;
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
  active?: boolean;
}

export function IconNavLink({ to, icon: Icon, children, className, active }: IconNavLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center gap-2 transition hover:text-foreground",
        active ? "text-foreground" : "text-foreground/80",
        className,
      )}
    >
      <Icon className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
      {children}
    </Link>
  );
}

interface IconAnchorProps {
  href: string;
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
}

export function IconAnchor({ href, icon: Icon, children, className }: IconAnchorProps) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center gap-2 text-foreground/80 transition hover:text-foreground",
        className,
      )}
    >
      <Icon className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
      {children}
    </a>
  );
}

interface FooterIconLinkProps {
  to: string;
  icon: LucideIcon;
  children: React.ReactNode;
}

export function FooterIconLink({ to, icon: Icon, children }: FooterIconLinkProps) {
  return (
    <li>
      <Link
        to={to}
        className="inline-flex items-center gap-2.5 text-foreground/80 transition hover:text-foreground"
      >
        <Icon className="h-4 w-4 shrink-0 text-accent/80" aria-hidden />
        {children}
      </Link>
    </li>
  );
}

interface AppNavIconLinkProps {
  to: string;
  icon: LucideIcon;
  label: string;
  active?: boolean;
}

export function AppNavIconLink({ to, icon: Icon, label, active }: AppNavIconLinkProps) {
  return (
    <Link
      to={to}
      title={label}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm transition",
        active
          ? "bg-accent/15 text-accent"
          : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
