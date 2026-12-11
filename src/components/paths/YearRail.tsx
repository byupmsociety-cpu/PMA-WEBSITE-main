import { MONTH_NAMES, type StudentPath } from "@/lib/paths";

interface YearRailProps {
  path: StudentPath;
  month: number;
  activePhaseId?: string;
  onSelect?: (phaseId: string) => void;
}

/**
 * Twelve months in the BYU school year order (September first), each tinted by the
 * phase it belongs to, with a marker on the current month. The site's signature:
 * PM recruiting is a calendar problem, so the calendar is the interface.
 */
const SCHOOL_YEAR_ORDER = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8];

const YearRail = ({ path, month, activePhaseId, onSelect }: YearRailProps) => {
  const phaseFor = (m: number) => path.phases.find((p) => p.months.includes(m));

  return (
    <div className="w-full" aria-label={`${path.name} recruiting year`}>
      <ol className="grid grid-cols-12 gap-[3px]">
        {SCHOOL_YEAR_ORDER.map((m) => {
          const phase = phaseFor(m);
          const isNow = m === month;
          const isActive = phase && phase.id === activePhaseId;
          return (
            <li key={m} className="relative">
              <button
                type="button"
                disabled={!phase || !onSelect}
                onClick={() => phase && onSelect?.(phase.id)}
                aria-label={`${MONTH_NAMES[m - 1]}${phase ? `: ${phase.title}` : ""}${isNow ? " (now)" : ""}`}
                className={`block w-full h-9 md:h-11 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  isActive
                    ? "bg-primary"
                    : phase
                      ? `${path.phases.indexOf(phase) % 2 ? "bg-primary/25" : "bg-primary/10"} hover:bg-primary/40`
                      : "bg-muted"
                } ${onSelect && phase ? "cursor-pointer" : "cursor-default"}`}
              />
              <span
                className={`mt-1.5 block text-center text-[11px] md:text-xs tabular-nums ${
                  isNow ? "font-bold text-primary" : "text-muted-foreground"
                }`}
              >
                {MONTH_NAMES[m - 1]}
              </span>
              {isNow && (
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold uppercase text-primary">
                  Now
                  <span className="absolute left-1/2 top-full h-2 w-px -translate-x-1/2 bg-primary" aria-hidden="true" />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default YearRail;
