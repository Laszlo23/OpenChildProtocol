import { ShieldCheck, Clock, Hash } from "lucide-react";
import { formatHashSnippet, formatMemoTimestamp } from "@/lib/case-memo";

interface MemoTrustBadgeProps {
  occurredAt: string;
  recordedAt: string;
  contentHash: string;
}

export function MemoTrustBadge({ occurredAt, recordedAt, contentHash }: MemoTrustBadgeProps) {
  const sameMoment = Math.abs(new Date(occurredAt).getTime() - new Date(recordedAt).getTime()) < 60_000;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1" title="Zeitpunkt des Ereignisses">
        <Clock className="h-3 w-3" aria-hidden />
        Ereignis: {formatMemoTimestamp(occurredAt)}
      </span>
      {!sameMoment && (
        <span className="inline-flex items-center gap-1" title="Unveränderlicher Erfassungszeitpunkt">
          <ShieldCheck className="h-3 w-3 text-accent" aria-hidden />
          Erfasst: {formatMemoTimestamp(recordedAt)}
        </span>
      )}
      {sameMoment && (
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3 w-3 text-accent" aria-hidden />
          Zeitstempel gesichert
        </span>
      )}
      <span className="inline-flex items-center gap-1 font-mono" title={`Integritäts-Hash: ${contentHash}`}>
        <Hash className="h-3 w-3" aria-hidden />
        {formatHashSnippet(contentHash)}
      </span>
    </div>
  );
}
