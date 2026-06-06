import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { backend } from "@/lib/api/backend";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/wissen")({
  component: WissenPage,
  head: () =>
    pageMeta({
      title: "Wissensdatenbank — Obsorge, Verfahren & Rechte",
      description: "Kindeswohl, Obsorge und Familienverfahren in Österreich verständlich erklärt — für Eltern und Vertrauenspersonen.",
      path: "/wissen",
    }),
});

function WissenPage() {
  const [articles, setArticles] = useState<{ slug: string; title: string; category: string }[]>([]);
  const [selected, setSelected] = useState<{ title: string; content: string } | null>(null);

  useEffect(() => {
    backend.agent.knowledge().then((r) => setArticles(r.articles)).catch(() => {
      setArticles([
        { slug: "obsorge", title: "Obsorge (Sorgerecht)", category: "Verfahren" },
        { slug: "besuchsrecht", title: "Besuchsrecht", category: "Rechte" },
      ]);
    });
  }, []);

  async function loadArticle(slug: string) {
    const staticContent: Record<string, { title: string; content: string }> = {
      obsorge: {
        title: "Obsorge (Sorgerecht)",
        content:
          "Obsorge regelt Personal- und Vermögenssorge. In Österreich haben Eltern grundsätzlich gemeinsame Obsorge (§ 176 ABGB). Entscheidend ist das Kindeswohl.",
      },
      besuchsrecht: {
        title: "Besuchsrecht",
        content: "Das Kind hat das Recht auf Kontakt zu beiden Elternteilen (§ 148 ABGB).",
      },
    };
    try {
      const a = await backend.knowledge.get(slug);
      if (a) {
        setSelected(a);
        return;
      }
    } catch {
      /* offline */
    }
    if (staticContent[slug]) {
      setSelected(staticContent[slug]);
      return;
    }
    try {
      const res = await backend.agent.chat({ message: slug.replace(/-/g, " ") });
      setSelected({ title: slug, content: res.reply });
    } catch {
      setSelected(staticContent.obsorge!);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-4xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Startseite</Link>
        <h1 className="display mt-6 text-4xl">Wissensdatenbank</h1>
        <p className="mt-2 text-muted-foreground">Österreichisches Familienrecht — einfach erklärt.</p>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <ul className="space-y-2">
            {articles.map((a) => (
              <li key={a.slug}>
                <button
                  onClick={() => loadArticle(a.slug)}
                  className="w-full rounded-lg border border-border px-4 py-3 text-left text-sm hover:bg-secondary/50"
                >
                  <span className="font-medium">{a.title}</span>
                  <span className="ml-2 text-xs text-muted-foreground">{a.category}</span>
                </button>
              </li>
            ))}
          </ul>
          {selected && (
            <div className="rounded-xl border border-border p-6">
              <h2 className="font-serif text-2xl">{selected.title}</h2>
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap">{selected.content}</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
