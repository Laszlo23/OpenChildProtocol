import { BUNDESLAENDER } from "@/data/transparency-dummy";

interface BundeslandFilterProps {
  selected?: string;
  onSelect: (bundesland: string | undefined) => void;
  counts?: { name: string; hasEnoughData: boolean }[];
}

export function BundeslandFilter({ selected, onSelect, counts }: BundeslandFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onSelect(undefined)}
        className={`rounded-full px-4 py-2 text-sm transition ${
          !selected ? "bg-foreground text-background" : "border border-border hover:bg-secondary/50"
        }`}
      >
        Österreich
      </button>
      {BUNDESLAENDER.map((bl) => {
        const info = counts?.find((c) => c.name === bl);
        const disabled = counts && info && !info.hasEnoughData;
        return (
          <button
            key={bl}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(bl)}
            title={disabled ? "Mindestens 5 Fälle erforderlich" : undefined}
            className={`rounded-full px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
              selected === bl ? "bg-foreground text-background" : "border border-border hover:bg-secondary/50"
            }`}
          >
            {bl}
          </button>
        );
      })}
    </div>
  );
}
