import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { backend } from "@/lib/api/backend";
import { FORUM_CATEGORIES, localCreateForumReply, localGetForumTopic } from "@/lib/local-forum";

export const Route = createFileRoute("/forum_/$slug")({
  component: ForumTopicPage,
});

function ForumTopicPage() {
  const { slug } = Route.useParams();
  const [topic, setTopic] = useState<{
    title: string;
    body: string;
    authorName: string;
    category: string;
    createdAt: string;
  } | null>(null);
  const [replies, setReplies] = useState<{ id: string; body: string; authorName: string; createdAt: string }[]>([]);
  const [replyBody, setReplyBody] = useState("");
  const [authorName, setAuthorName] = useState("");

  function load() {
    backend.forum
      .getTopic(slug)
      .then((r) => {
        setTopic({
          title: r.title,
          body: r.body,
          authorName: r.authorName,
          category: r.category,
          createdAt: r.createdAt,
        });
        setReplies(r.replies);
      })
      .catch(() => {
        const local = localGetForumTopic(slug);
        if (local) {
          setTopic(local.topic);
          setReplies(local.replies);
        }
      });
  }

  useEffect(() => {
    load();
  }, [slug]);

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyBody.trim() || !authorName.trim()) return;
    try {
      await backend.forum.createReply({ slug, body: replyBody, authorName });
    } catch {
      localCreateForumReply(slug, replyBody, authorName);
    }
    setReplyBody("");
    load();
  }

  if (!topic) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <main className="mx-auto max-w-2xl px-6 py-32 text-muted-foreground">Thema wird geladen…</main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-2xl px-6 py-32 md:px-10">
        <Link to="/forum" className="text-sm text-muted-foreground">← Forum</Link>
        <p className="mt-6 text-xs text-muted-foreground">
          {FORUM_CATEGORIES.find((c) => c.id === topic.category)?.label} · {topic.authorName} ·{" "}
          {new Date(topic.createdAt).toLocaleDateString("de-AT")}
        </p>
        <h1 className="display mt-2 text-3xl">{topic.title}</h1>
        <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed">{topic.body}</p>

        <h2 className="mt-10 font-serif text-xl">{replies.length} Antworten</h2>
        <ul className="mt-4 space-y-4">
          {replies.map((r) => (
            <li key={r.id} className="rounded-xl border border-border bg-secondary/10 p-4">
              <p className="text-xs text-muted-foreground">
                {r.authorName} · {new Date(r.createdAt).toLocaleString("de-AT")}
              </p>
              <p className="mt-2 text-sm whitespace-pre-wrap">{r.body}</p>
            </li>
          ))}
        </ul>

        <form onSubmit={handleReply} className="mt-10 space-y-3 rounded-xl border border-border p-6">
          <h3 className="font-medium">Antworten</h3>
          <input
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Name oder Pseudonym"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm"
          />
          <textarea
            required
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            placeholder="Sachlich und respektvoll — Kindeswohl im Blick"
            rows={3}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-full bg-foreground px-5 py-2 text-sm text-background">
            Antwort senden
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
