import { useState } from "react";
import { RefreshCw, Heart } from "lucide-react";
import { quoteForVisit, type HopeQuote } from "@/data/hope-quotes";

export function HopeQuoteBanner() {
  const [quote, setQuote] = useState<HopeQuote>(() => quoteForVisit());

  function refreshQuote() {
    setQuote(quoteForVisit(true));
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/10 via-background to-secondary/30 px-6 py-8 md:px-10 md:py-10">
      <Heart className="absolute right-6 top-6 h-8 w-8 text-accent/20" aria-hidden />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow text-accent">Für Ihr Kind</p>
        <button
          type="button"
          onClick={refreshQuote}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:border-accent/40 hover:text-foreground"
          title="Neues aufmunterndes Zitat"
        >
          <RefreshCw className="h-3 w-3" aria-hidden />
          Anderes Zitat
        </button>
      </div>
      <blockquote className="mt-3 max-w-3xl font-serif text-xl leading-relaxed text-foreground md:text-2xl">
        „{quote.text}"
      </blockquote>
      {quote.author && (
        <p className="mt-4 text-sm text-muted-foreground">— {quote.author}</p>
      )}
      <p className="mt-4 text-xs text-muted-foreground">
        Wenn es gerade schwer wird: Sie sind nicht allein. Ein Schritt nach dem anderen — für Ihr Kind.
      </p>
    </section>
  );
}
