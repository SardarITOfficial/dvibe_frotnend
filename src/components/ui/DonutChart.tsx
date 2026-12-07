type DonutTone = "success" | "warning" | "danger" | "accent";

type DonutSegment = { label: string; value: number; tone: DonutTone };

type DonutChartProps = {
  segments: DonutSegment[];
  centerValue: string;
  centerLabel: string;
};

const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const TONE_CLASSES: Record<DonutTone, { stroke: string; dot: string }> = {
  success: { stroke: "stroke-success", dot: "bg-success" },
  warning: { stroke: "stroke-warning", dot: "bg-warning" },
  danger: { stroke: "stroke-danger", dot: "bg-danger" },
  accent: { stroke: "stroke-accent", dot: "bg-accent" },
};

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
}: DonutChartProps) {
  const total = segments.reduce((sum, { value }) => sum + value, 0);

  const arcs =
    total > 0
      ? segments.map((segment, index) => ({
          ...segment,
          length: (segment.value / total) * CIRCUMFERENCE,
          start:
            (segments
              .slice(0, index)
              .reduce((sum, { value }) => sum + value, 0) /
              total) *
            CIRCUMFERENCE,
        }))
      : [];

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative size-36 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            strokeWidth="12"
            className="stroke-accent-soft"
          />
          {arcs.map(({ label, length, start, tone }) => (
            <circle
              key={label}
              cx="50"
              cy="50"
              r={RADIUS}
              fill="none"
              strokeWidth="12"
              strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
              strokeDashoffset={-start}
              className={TONE_CLASSES[tone].stroke}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-ink">{centerValue}</span>
          <span className="text-xs text-muted">{centerLabel}</span>
        </div>
      </div>

      <ul className="flex flex-col gap-2">
        {segments.map(({ label, value, tone }) => (
          <li key={label} className="flex items-center gap-2 text-sm text-ink">
            <span
              aria-hidden
              className={`size-2.5 rounded-full ${TONE_CLASSES[tone].dot}`}
            />
            {label}
            <span className="font-semibold">{value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}