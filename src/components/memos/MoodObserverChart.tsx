import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";
import { MOOD_SCALE, memosToChartPoints, moodLabel, type CaseMemo } from "@/lib/case-memo";

interface MoodObserverChartProps {
  memos: CaseMemo[];
  childName?: string;
}

export function MoodObserverChart({ memos, childName }: MoodObserverChartProps) {
  const points = memosToChartPoints(memos);

  if (points.length < 2) {
    return (
      <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        {points.length === 0
          ? "Noch keine Stimmungs-Einträge — wählen Sie bei Memos die Beobachter-Skala, um den emotionalen Verlauf sichtbar zu machen."
          : "Mindestens zwei Einträge mit Stimmung — dann sehen Sie den Verlauf über die Zeit."}
      </div>
    );
  }

  const chartData = points.map((p) => ({
    ...p,
    mood: p.mood as number,
  }));

  return (
    <div className="rounded-xl border border-border p-4">
      <h3 className="font-serif text-lg font-normal">
        Emotionaler Verlauf{childName ? ` — ${childName}` : ""}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">
        Beobachter-Skala über die Zeit — für Eltern, Vertrauenspersonen und Gericht nachvollziehbar.
      </p>
      <div className="mt-4 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis
              domain={[-2, 2]}
              ticks={[-2, -1, 0, 1, 2]}
              tickFormatter={(v) => MOOD_SCALE.find((m) => m.value === v)?.emoji ?? String(v)}
              width={32}
            />
            <ReferenceLine y={0} stroke="hsl(var(--border))" strokeDasharray="4 4" />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as (typeof chartData)[0];
                return (
                  <div className="max-w-xs rounded-lg border border-border bg-background p-3 text-xs shadow-sm">
                    <p className="font-medium">{moodLabel(d.mood as -2 | -1 | 0 | 1 | 2)}</p>
                    <p className="mt-1 text-muted-foreground">{d.excerpt}</p>
                  </div>
                );
              }}
            />
            <Line
              type="monotone"
              dataKey="mood"
              stroke="hsl(var(--accent))"
              strokeWidth={2}
              dot={{ r: 5, fill: "hsl(var(--accent))" }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
        {MOOD_SCALE.map((m) => (
          <span key={m.value}>
            {m.emoji} {m.short}
          </span>
        ))}
      </div>
    </div>
  );
}
