import { Link } from "@tanstack/react-router";
import { Bot, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AgentDisclaimer } from "@/components/transparency/AgentDisclaimer";

interface AgentAdviceCardProps {
  tip: string;
  topSuggestion?: { title: string; agentPrompt?: string };
}

export function AgentAdviceCard({ tip, topSuggestion }: AgentAdviceCardProps) {
  const agentSearch = topSuggestion?.agentPrompt
    ? { prompt: topSuggestion.agentPrompt }
    : undefined;

  return (
    <Card className="border-accent/20 bg-accent/5 shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 font-serif text-lg font-normal">
          <Bot className="h-5 w-5 text-accent" aria-hidden />
          Rat vom Familienagent
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed text-foreground/90">{tip}</p>
        {topSuggestion && (
          <div className="rounded-xl border border-border bg-background/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Nächster Schritt
            </p>
            <p className="mt-1 font-medium">{topSuggestion.title}</p>
            <Link
              to="/app/agent"
              search={agentSearch}
              className="mt-3 inline-flex items-center gap-1 text-sm text-accent underline-offset-4 hover:underline"
            >
              Mit Agent starten
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        )}
        <AgentDisclaimer className="text-xs" />
      </CardContent>
    </Card>
  );
}
