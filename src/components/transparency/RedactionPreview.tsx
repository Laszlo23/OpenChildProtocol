interface RedactionPreviewProps {
  original: string;
  redacted: string;
}

export function RedactionPreview({ original, redacted }: RedactionPreviewProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Original (privat)</p>
        <pre className="max-h-64 overflow-auto rounded-xl border border-border bg-secondary/20 p-4 text-xs whitespace-pre-wrap">
          {original.slice(0, 1500)}
        </pre>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Geschwärzt (öffentlich)</p>
        <pre className="max-h-64 overflow-auto rounded-xl border border-accent/30 bg-accent/5 p-4 text-xs whitespace-pre-wrap">
          {redacted.slice(0, 1500)}
        </pre>
      </div>
    </div>
  );
}
