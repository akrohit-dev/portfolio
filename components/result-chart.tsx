interface ResultChartProps {
  bars: { label: string; value: number; display: string }[];
  unit: string;
}

/** Before and after bars, drawn from zero so their lengths compare honestly. They grow with the block they sit in. */
export function ResultChart({ bars, unit }: ResultChartProps) {
  const max = Math.max(...bars.map((b) => b.value));

  return (
    <figure>
      <dl className="space-y-3">
        {bars.map((bar, i) => (
          <div key={bar.label} className="grid grid-cols-[6rem_1fr_4rem] items-center gap-3 text-sm">
            <dt>{bar.label}</dt>
            <dd aria-hidden="true" className="h-3">
              <div
                className={`reveal-bar h-full ${i === bars.length - 1 ? "bg-primary" : "bg-muted-foreground"}`}
                style={{ width: `${(bar.value / max) * 100}%`, transitionDelay: `${250 + i * 140}ms` }}
              />
            </dd>
            <dd className="text-right font-medium tabular-nums">{bar.display}</dd>
          </div>
        ))}
      </dl>
      <figcaption className="mt-3 text-sm text-muted-foreground">{unit}</figcaption>
    </figure>
  );
}
