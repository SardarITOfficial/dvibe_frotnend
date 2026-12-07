type BarChartDatum = { id: string; label: string; value: number };

type BarChartProps = { data: BarChartDatum[] };

export function BarChart({ data }: BarChartProps) {
  const max = Math.max(...data.map(({ value }) => value), 1);

  return (
    <ul className="flex flex-col gap-4">
      {data.map(({ id, label, value }) => (
        <li key={id} className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate text-ink">{label}</span>
            <span className="font-semibold text-ink">{value}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-accent-soft">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${(value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}