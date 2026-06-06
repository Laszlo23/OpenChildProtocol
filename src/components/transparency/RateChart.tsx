import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface RateChartProps {
  data: { label: string; rate: number }[];
}

export function RateChart({ data }: RateChartProps) {
  const chartData = data.map((d) => ({ name: d.label, rate: Math.round(d.rate * 100) }));
  return (
    <div className="h-64 w-full rounded-xl border border-border bg-background p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 48 }}>
          <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
          <YAxis unit="%" tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v: number) => [`${v} %`, "Anteil"]} />
          <Bar dataKey="rate" fill="oklch(0.55 0.08 45)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
