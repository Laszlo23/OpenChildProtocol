import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MessageSquare, Plus } from "lucide-react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { backend } from "@/lib/api/backend";
import {
  FORUM_CATEGORIES,
  localCreateForumTopic,
  localListForumTopics,
  type ForumTopic,
} from "@/lib/local-forum";

export const Route = createFileRoute("/forum")({
  component: ForumPage,
  head: () => ({
    meta: [
      { title: "Elternforum — KinderStimme Austria" },
      {
        name: "description",
        content: "Austausch für Eltern in Familienverfahren — sachlich, kindzentriert, ohne Hetze.",
      },
    ],
  }),
});

function ForumPage() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [category, setCategory] = useState("allgemein");
  const [status, setStatus] = useState("");

  function loadTopics() {
    backend.forum
      .listTopics()
      .then((r) =>
        setTopics(
          r.topics.map((t) => ({
            slug: t.slug,
            title: t.title,
            body: t.excerpt,
            authorName: t.authorName,
            category: t.category,
            createdAt: t.createdAt,
            replyCount: t.replyCount,
          })),
        ),
      )
      .catch(() => setTopics(localListForumTopics()));
  }

  useEffect(() => {
    loadTopics();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim() || !authorName.trim()) return;
    setStatus("");
    try {
      const r = await backend.forum.createTopic({ title, body, authorName, category });
      navigate({ to: "/forum/$slug", params: { slug: r.slug } });
    } catch {
      const slug = localCreateForumTopic(title, body, authorName, category);
      navigate({ to: "/forum/$slug", params: { slug } });
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground">← Startseite</Link>
        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="display text-4xl">Elternforum</h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Austausch für Eltern und Vertrauenspersonen — sachlich, anonym wählbar, immer mit dem Kind im Mittelpunkt.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm text-background"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Neues Thema
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="mt-8 space-y-4 rounded-xl border border-border p-6">
            <input
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Ihr Name oder Pseudonym"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm"
            />
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Thema"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm"
            >
              {FORUM_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            <textarea
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Ihre Frage oder Erfahrung — respektvoll, ohne Personennamen Dritter wenn möglich"
              rows={4}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-full bg-accent px-5 py-2 text-sm text-accent-foreground">
              Veröffentlichen
            </button>
            {status && <p className="text-sm text-muted-foreground">{status}</p>}
          </form>
        )}

        <ul className="mt-10 space-y-4">
          {topics.map((t) => (
            <li key={t.slug}>
              <Link
                to="/forum/$slug"
                params={{ slug: t.slug }}
                className="block rounded-xl border border-border p-5 transition hover:border-accent/40 hover:bg-accent/5"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>{FORUM_CATEGORIES.find((c) => c.id === t.category)?.label ?? t.category}</span>
                  <span>·</span>
                  <span>{t.authorName}</span>
                  <span>·</span>
                  <span>{new Date(t.createdAt).toLocaleDateString("de-AT")}</span>
                </div>
                <h2 className="mt-2 font-serif text-xl">{t.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{t.body}</p>
                <p className="mt-3 inline-flex items-center gap-1 text-xs text-accent">
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden />
                  {t.replyCount} Antworten
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </div>
  );
}
