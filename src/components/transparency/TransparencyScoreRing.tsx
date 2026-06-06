interface TransparencyScoreRingProps {
  score: number;
  size?: number;
}

export function TransparencyScoreRing({ score, size = 160 }: TransparencyScoreRingProps) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="oklch(0.9 0.02 255)" strokeWidth={8} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="oklch(0.55 0.08 45)"
          strokeWidth={8}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute text-center">
        <p className="font-serif text-4xl text-foreground">{score}</p>
        <p className="text-xs text-muted-foreground">von 100</p>
      </div>
    </div>
  );
}
