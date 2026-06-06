export function AgentDisclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`rounded-lg border border-accent/30 bg-accent/5 p-3 text-sm text-foreground/80 ${className}`}>
      Diese KI ersetzt keine anwaltliche Beratung. Sie hilft bei Struktur, Verständnis und Vorbereitung.{" "}
      <a href="/ki-hinweis" className="underline underline-offset-2">
        Mehr erfahren
      </a>
    </p>
  );
}
