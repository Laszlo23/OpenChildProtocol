import { Link } from "@tanstack/react-router";
import {
  FolderOpen,
  FileCheck,
  ShieldCheck,
  MessageSquare,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardSuggestion } from "@/lib/dashboard";

interface CaseOverviewProps {
  caseTitle: string | null;
  region?: string;
  docCount: number;
  anchoredCount: number;
  eventCount: number;
  messageCount: number;
  suggestions: DashboardSuggestion[];
}

export function CaseOverviewPanel({
  caseTitle,
  region,
  docCount,
  anchoredCount,
  eventCount,
  messageCount,
  suggestions,
}: CaseOverviewProps) {
  const stats = [
    { label: "Dokumente", value: docCount, icon: FolderOpen },
    { label: "Verifiziert", value: anchoredCount, icon: ShieldCheck },
    { label: "Ereignisse", value: eventCount, icon: FileCheck },
    { label: "Nachrichten", value: messageCount, icon: MessageSquare },
  ];

  return (
    <div className="space-y-6">
      <Card className="shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="font-serif text-2xl font-normal">
            {caseTitle ?? "Noch kein Fall"}
          </CardTitle>
          {region && <p className="text-sm text-muted-foreground">{region}</p>}
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Ihr übersichtlicher Fall — dokumentiert, nachweisbar, im Interesse Ihres Kindes.
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-secondary/20 p-3 text-center">
                <s.icon className="mx-auto h-4 w-4 text-muted-foreground" aria-hidden />
                <dt className="mt-2 text-xs text-muted-foreground">{s.label}</dt>
                <dd className="font-serif text-2xl">{s.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 font-serif text-lg font-normal">
            <Sparkles className="h-5 w-5 text-accent" aria-hidden />
            Nächste Schritte
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {suggestions.slice(0, 5).map((s) => (
              <li key={s.id}>
                <Link
                  to={s.href}
                  {...(s.href === "/app/agent" && s.agentPrompt
                    ? { search: { prompt: s.agentPrompt } }
                    : {})}
                  className="group flex items-start gap-3 rounded-xl border border-border p-3 transition hover:border-accent/40 hover:bg-accent/5"
                >
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-accent" />
                  <div>
                    <p className="font-medium text-sm">{s.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{s.description}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
