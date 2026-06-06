import { createFileRoute } from "@tanstack/react-router";
import { pageMeta } from "@/lib/seo";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { Mission } from "@/components/site/Mission";
import { Features } from "@/components/site/Features";
import { Stakeholders } from "@/components/site/Stakeholders";
import { Timeline } from "@/components/site/Timeline";
import { Transparency } from "@/components/site/Transparency";
import { Stories } from "@/components/site/Stories";
import { Waitlist } from "@/components/site/Waitlist";
import { CTA } from "@/components/site/CTA";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () =>
    pageMeta({
      title: "Der digitale Begleiter für Familienverfahren",
      description:
        "Digitale Infrastruktur für Kinderschutz, Transparenz und Zusammenarbeit. KI-Familienagent, Evidence Vault, Hilfe für Eltern in Österreich.",
      path: "/",
    }),
  component: Index,
});

function Index() {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <Nav />
      <main>
        <Hero />
        <Mission />
        <Features />
        <Stakeholders />
        <Timeline />
        <Transparency />
        <Stories />
        <Waitlist />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
