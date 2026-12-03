import { cn } from "@/lib/utils";

/** Lighthouse-style circular score (green ≥ 90, amber ≥ 50, red below). */
export function ScoreRing({ value, label, size = 96 }: { value: number; label: string; size?: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const tone = clamped >= 90 ? "text-emerald-500" : clamped >= 50 ? "text-amber-500" : "text-red-500";

  return (
    <figure className="flex flex-col items-center gap-2 text-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={`${label}: ${clamped}`}>
          <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="8" className="stroke-border" />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - clamped / 100)}
            className={cn("stroke-current", tone)}
          />
        </svg>
        <span className={cn("absolute inset-0 flex items-center justify-center text-2xl font-extrabold", tone)}>{clamped}</span>
      </div>
      <figcaption className="text-xs font-semibold text-muted">{label}</figcaption>
    </figure>
  );
}
