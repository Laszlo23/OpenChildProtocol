import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { backend } from "@/lib/api/backend";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/geschichten")({
  component: GeschichtenPage,
});

function GeschichtenPage() {
  const [stories, setStories] = useState<{ id: string; body: string }[]>([]);
  const [body, setBody] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    backend.stories.list().then((r) => setStories(r.stories)).catch(() => {});
  }, [submitted]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await backend.stories.submit(body);
    setBody("");
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground">← Startseite</Link>
        <h1 className="display mt-6 text-4xl">Story Hub</h1>
        <p className="mt-2 text-muted-foreground">
          Anonyme Geschichten — automatische Schwärzung vor Veröffentlichung.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-4">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            placeholder="Das ist uns passiert…"
            className="w-full rounded-xl border border-border p-4 text-sm"
            rows={6}
          />
          <button type="submit" className="rounded-full bg-foreground px-6 py-2.5 text-sm text-background">
            Geschichte einreichen
          </button>
        </form>

        {submitted && (
          <p className="mt-4 text-sm text-accent">Danke! Ihre Geschichte wird geprüft und anonymisiert.</p>
        )}

        <div className="mt-12 space-y-6">
          {stories.map((s) => (
            <blockquote key={s.id} className="rounded-xl border border-border p-6 font-serif text-lg italic">
              „{s.body}"
            </blockquote>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
