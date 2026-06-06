import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { blogPostsByCategory, type BlogPost } from "@/data/blog-posts";

export const Route = createFileRoute("/blog")({
  component: BlogPage,
  head: () => ({
    meta: [
      { title: "Blog — KinderStimme Austria | Familienrecht & Kindeswohl" },
      {
        name: "description",
        content: "Aktuelle Einblicke: Fallverfolgung, Erziehung, Transparenz in Familienverfahren — das Kind im Mittelpunkt.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
});

const CATEGORY_LABELS: Record<BlogPost["category"], string> = {
  fallverfolgung: "Fallverfolgung",
  erziehung: "Erziehung",
  recht: "Recht & Agent",
  transparenz: "Transparenz",
  plattform: "Plattform",
};

function BlogPage() {
  const posts = blogPostsByCategory();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-32 md:px-10">
        <Link to="/" className="text-sm text-muted-foreground">← Startseite</Link>
        <h1 className="display mt-6 text-4xl">Blog</h1>
        <p className="mt-2 text-muted-foreground">
          Fallverfolgung, Erziehung, Transparenz — state of the art für Familienverfahren. Immer mit dem Kind im Mittelpunkt.
        </p>

        <ul className="mt-12 space-y-8">
          {posts.map((post) => (
            <li key={post.slug}>
              <article>
                <p className="text-xs text-muted-foreground">
                  {CATEGORY_LABELS[post.category]} · {post.publishedAt} · {post.readingMinutes} Min.
                </p>
                <Link to="/blog/$slug" params={{ slug: post.slug }} className="group block">
                  <h2 className="mt-2 font-serif text-2xl group-hover:text-accent">{post.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{post.excerpt}</p>
                </Link>
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-secondary px-2 py-0.5 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </div>
  );
}
