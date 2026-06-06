import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { getBlogPost } from "@/data/blog-posts";

export const Route = createFileRoute("/blog_/$slug")({
  component: BlogArticlePage,
  head: ({ params }) => {
    const post = getBlogPost(params.slug);
    return {
      meta: post
        ? [
            { title: `${post.title} — KinderStimme Blog` },
            { name: "description", content: post.excerpt },
            { property: "og:title", content: post.title },
            { property: "og:description", content: post.excerpt },
            { property: "og:type", content: "article" },
          ]
        : [{ title: "Artikel — KinderStimme Blog" }],
    };
  },
});

function renderMarkdown(content: string) {
  return content.split("\n").map((line, i) => {
    if (line.startsWith("## ")) {
      return (
        <h2 key={i} className="mt-8 font-serif text-2xl">
          {line.slice(3)}
        </h2>
      );
    }
    if (line.startsWith("### ")) {
      return (
        <h3 key={i} className="mt-6 font-serif text-xl">
          {line.slice(4)}
        </h3>
      );
    }
    if (line.startsWith("> ")) {
      return (
        <blockquote key={i} className="mt-4 border-l-4 border-accent pl-4 italic text-muted-foreground">
          {line.slice(2)}
        </blockquote>
      );
    }
    if (line.startsWith("- ")) {
      return (
        <li key={i} className="ml-4 mt-1 list-disc text-sm">
          {line.slice(2)}
        </li>
      );
    }
    if (!line.trim()) return <br key={i} />;
    return (
      <p key={i} className="mt-4 text-sm leading-relaxed">
        {line}
      </p>
    );
  });
}

function BlogArticlePage() {
  const { slug } = Route.useParams();
  const post = getBlogPost(slug);

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <main className="mx-auto max-w-2xl px-6 py-32">
          <p>Artikel nicht gefunden.</p>
          <Link to="/blog" className="mt-4 inline-block underline">
            Zum Blog
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <article className="mx-auto max-w-2xl px-6 py-32 md:px-10">
        <Link to="/blog" className="text-sm text-muted-foreground">← Blog</Link>
        <p className="mt-6 text-xs text-muted-foreground">
          {post.author} · {post.publishedAt} · {post.readingMinutes} Min. Lesezeit
        </p>
        <h1 className="display mt-4 text-4xl">{post.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>
        <div className="prose prose-sm mt-10 max-w-none">{renderMarkdown(post.content)}</div>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link to="/fall-check" className="rounded-full bg-foreground px-5 py-2.5 text-sm text-background">
            Fall-Check starten
          </Link>
          <Link to="/forum" className="rounded-full border border-border px-5 py-2.5 text-sm">
            Im Forum diskutieren
          </Link>
        </div>
      </article>
      <Footer />
    </div>
  );
}
