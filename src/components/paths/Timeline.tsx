import { MONTH_NAMES, currentPhase, type StudentPath } from "@/lib/paths";

interface TimelineProps {
  path: StudentPath;
  /** Today. The line starts at this month and runs 12 months. */
  today: Date;
}

/**
 * A horizontal line across the next 12 months. Each stretch of the plan is a bar
 * above the line with its name; month labels sit below. Click a bar to jump to its
 * card. Scrolls sideways on phones rather than squeezing.
 */
const Timeline = ({ path, today }: TimelineProps) => {
  const month = today.getMonth() + 1;
  const year = today.getFullYear();

  const months = Array.from({ length: 12 }, (_, i) => {
    const m = ((month - 1 + i) % 12) + 1;
    const y = year + Math.floor((month - 1 + i) / 12);
    return { m, y, phase: path.phases.find((p) => p.months.includes(m)) ?? currentPhase(path, m) };
  });

  const segments: { phaseId: string; short: string; start: number; span: number }[] = [];
  months.forEach((mo, i) => {
    const last = segments[segments.length - 1];
    if (last && last.phaseId === mo.phase.id) last.span++;
    else segments.push({ phaseId: mo.phase.id, short: mo.phase.short, start: i, span: 1 });
  });

  const jump = (id: string) =>
    document.getElementById(`phase-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <>
    <p className="md:hidden mb-3 text-xs text-muted-foreground">Swipe to see the whole year →</p>
    <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0 pb-2">
      <div className="min-w-[760px]">
        {/* Bars */}
        <div className="grid grid-cols-12 gap-x-1.5 items-end">
          {segments.map((s, i) => {
            const isNow = i === 0;
            return (
              <button
                key={`${s.phaseId}-${s.start}`}
                type="button"
                onClick={() => jump(s.phaseId)}
                style={{ gridColumn: `${s.start + 1} / span ${s.span}` }}
                className="group text-left focus-visible:outline-none"
              >
                <span
                  className={`block text-xs md:text-sm font-bold leading-tight mb-2 pr-1 ${
                    isNow ? "text-primary" : "text-foreground/70 group-hover:text-primary"
                  }`}
                >
                  {isNow && <span className="block text-[11px] font-semibold text-secondary">You are here</span>}
                  {s.short}
                </span>
                <span
                  className={`block h-3 transition-colors group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 ${
                    isNow ? "bg-primary" : "bg-primary/25 group-hover:bg-primary/50"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* The line and month ticks */}
        <div className="relative mt-3">
          <div className="absolute left-0 right-0 top-0 h-px bg-foreground/30" aria-hidden="true" />
          <ol className="grid grid-cols-12 gap-x-1.5">
            {months.map((mo, i) => (
              <li key={`${mo.m}-${mo.y}`} className="relative pt-3">
                <span className="absolute left-0 top-0 h-2 w-px bg-foreground/40" aria-hidden="true" />
                {i === 0 && (
                  <span className="absolute left-0 -top-1.5 h-3 w-3 rounded-full bg-secondary ring-4 ring-background" aria-hidden="true" />
                )}
                <span className={`block text-xs md:text-sm tabular-nums ${i === 0 ? "font-bold text-secondary" : "text-muted-foreground"}`}>
                  {i === 0 ? "Today" : MONTH_NAMES[mo.m - 1]}
                </span>
                {(i === 0 || mo.m === 1) && (
                  <span className="block text-[11px] tabular-nums text-muted-foreground">
                    {i === 0 ? `${MONTH_NAMES[mo.m - 1]} ${mo.y}` : mo.y}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
    </>
  );
};

export default Timeline;
