import { Link } from "@tanstack/react-router";
import {
  Heart,
  Lock,
  Bot,
  Users,
  BookOpen,
  BarChart3,
  ClipboardCheck,
  Library,
  EyeOff,
  Shield,
  FileText,
  HandHeart,
  Scale,
  MessageSquare,
  LifeBuoy,
  Newspaper,
} from "lucide-react";
import { FooterIconLink } from "@/components/nav/IconNavLink";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-5 md:px-10">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-accent" aria-hidden />
            <span className="font-serif text-xl tracking-tight text-foreground">
              KinderStimme Austria
            </span>
          </div>
          <p className="mt-4 max-w-sm font-serif text-lg italic text-foreground/70">
            „Jeder Fall ist ein Kind. Liebevolle Eltern sind das Fundament — wir helfen, das sichtbar und nachweisbar zu machen."
          </p>
        </div>
        <div>
          <p className="eyebrow text-muted-foreground">Plattform</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <FooterIconLink to="/hilfe" icon={LifeBuoy}>Hilfe & Anlaufstellen</FooterIconLink>
            <FooterIconLink to="/app" icon={Heart}>Mein Fall-Dashboard</FooterIconLink>
            <FooterIconLink to="/app/vault" icon={Lock}>Evidence Vault</FooterIconLink>
            <FooterIconLink to="/app/agent" icon={Bot}>KI-Familienagent</FooterIconLink>
            <FooterIconLink to="/app/board" icon={Users}>Familienboard</FooterIconLink>
            <FooterIconLink to="/wissen" icon={BookOpen}>Wissensdatenbank</FooterIconLink>
          </ul>
        </div>
        <div>
          <p className="eyebrow text-muted-foreground">Transparenz</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <FooterIconLink to="/transparenz" icon={BarChart3}>Transparenz-Index</FooterIconLink>
            <FooterIconLink to="/fall-check" icon={ClipboardCheck}>Fall-Check</FooterIconLink>
            <FooterIconLink to="/faelle" icon={Library}>Fallbibliothek</FooterIconLink>
            <FooterIconLink to="/forum" icon={MessageSquare}>Eltern-Forum</FooterIconLink>
            <FooterIconLink to="/blog" icon={Newspaper}>Blog & Einblicke</FooterIconLink>
            <FooterIconLink to="/dunkelziffer" icon={EyeOff}>Dunkelziffer</FooterIconLink>
          </ul>
        </div>
        <div>
          <p className="eyebrow text-muted-foreground">Organisation</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <FooterIconLink to="/datenschutz" icon={Shield}>Datenschutz</FooterIconLink>
            <FooterIconLink to="/impressum" icon={FileText}>Impressum</FooterIconLink>
            <FooterIconLink to="/ki-hinweis" icon={Bot}>KI-Hinweis</FooterIconLink>
            <FooterIconLink to="/spenden" icon={HandHeart}>Spenden</FooterIconLink>
            <FooterIconLink to="/geschichten" icon={Scale}>Story Hub</FooterIconLink>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-6 py-6 text-xs text-muted-foreground md:flex-row md:items-center md:px-10">
          <p>© {new Date().getFullYear()} KinderStimme Austria · Open Child Protection Protocol</p>
          <p>Ende-zu-Ende verschlüsselt · IPFS · DSGVO-konform</p>
        </div>
      </div>
    </footer>
  );
}
