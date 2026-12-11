import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { KEY_PROGRAMS, PATHS, SCHOOL_YEARS, nextTwelveMonths, type PathId, type PathTask } from "@/lib/paths";
import { SLACK_INVITE_URL } from "@/lib/links";

const TaskLink = ({ task, light }: { task: PathTask; light?: boolean }) => {
  if (!task.to && !task.href) return null;
  const className = `inline-flex items-center gap-1 text-sm font-semibold whitespace-nowrap underline-offset-4 hover:underline ${
    light ? "text-primary-foreground underline decoration-primary-foreground/40" : "text-secondary"
  }`;
  return task.href ? (
    <a href={task.href} target="_blank" rel="noopener noreferrer" className={className}>
      {task.linkLabel} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  ) : (
    <Link to={task.to!} className={className}>
      {task.linkLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
};

const PathPage = ({ pathId }: { pathId: PathId }) => {
  const path = PATHS[pathId];
  const today = new Date();
  const rows = nextTwelveMonths(path, today.getMonth() + 1, today.getFullYear());
  const [year, setYear] = useState<string | null>(null);
  const programs = KEY_PROGRAMS.filter((p) => p.track === pathId || p.track === "both").sort(
    (a, b) => ((a.opensMonth + 4) % 12) - ((b.opensMonth + 4) % 12),
  );

  return (
    <div className="bg-background text-foreground">
      <section className="pt-28 md:pt-36 pb-10">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="inline-flex border border-border bg-card p-1" role="tablist" aria-label="Choose a path">
            {(["internship", "full-time"] as const).map((id) => (
              <Link
                key={id}
                to={`/${id}`}
                role="tab"
                aria-selected={id === pathId}
                className={`px-4 md:px-5 py-2 text-sm md:text-base font-semibold transition-colors ${
                  id === pathId ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {PATHS[id].name}
              </Link>
            ))}
          </div>
          <h1 className="mt-6 text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">{path.headline}</h1>
          <p className="mt-4 text-lg md:text-xl text-foreground/80 max-w-2xl">{path.summary}</p>

          {pathId === "internship" && (
            <div className="mt-7 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Your school year">
              <span className="text-sm font-semibold mr-1">I'm a</span>
              {SCHOOL_YEARS.map((y) => (
                <button
                  key={y.id}
                  type="button"
                  role="radio"
                  aria-checked={year === y.id}
                  onClick={() => setYear(year === y.id ? null : y.id)}
                  className={`px-3 py-1.5 text-sm font-medium border transition-colors ${
                    year === y.id ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary"
                  }`}
                >
                  {y.label.toLowerCase()}
                </button>
              ))}
            </div>
          )}
          {year && (
            <p className="mt-4 max-w-2xl border-l-2 border-primary pl-4">
              {SCHOOL_YEARS.find((y) => y.id === year)!.advice}
              {year === "senior" && (
                <>
                  {" "}
                  <Link to="/full-time" className="font-semibold text-secondary hover:underline">
                    Switch to full-time
                  </Link>
                  .
                </>
              )}
            </p>
          )}
        </div>
      </section>

      {/* The next 12 months */}
      <section className="pb-16 md:pb-20">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <h2 className="sr-only">Your next 12 months</h2>
          <ol className="border-t-2 border-primary">
            {rows.map((r) => (
              <li
                key={r.label}
                className={`grid gap-2 md:grid-cols-[11rem_1fr] md:gap-8 py-6 md:py-7 border-b border-border ${
                  r.isNow ? "bg-primary text-primary-foreground -mx-4 px-4 md:-mx-6 md:px-6 border-b-0" : ""
                }`}
              >
                <div>
                  <p className={`font-heading text-lg font-bold ${r.isNow ? "" : "text-foreground"}`}>{r.label}</p>
                  {r.isNow && <p className="text-sm font-semibold text-primary-foreground/70">You are here</p>}
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-bold">{r.phase.title}</h3>
                  {r.isNow && <p className="mt-2 text-primary-foreground/85 max-w-2xl">{r.phase.why}</p>}
                  <ul className="mt-3 space-y-2">
                    {r.phase.tasks.map((t) => (
                      <li key={t.text} className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                        <span className={r.isNow ? "" : "text-foreground/80"}>{t.text}</span>
                        <TaskLink task={t} light={r.isNow} />
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Dates */}
      <section className="py-14 md:py-16 bg-muted/60 border-y border-border">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <h2 className="text-2xl md:text-3xl font-extrabold">Application windows from last year</h2>
          <p className="mt-2 text-muted-foreground">
            Some were open under two weeks. Dates move, so set alerts on{" "}
            <a href="https://apmlist.org/apm-calendar" target="_blank" rel="noopener noreferrer" className="font-semibold text-secondary hover:underline">
              APM List
            </a>
            .
          </p>
          <table className="mt-6 w-full text-left text-sm md:text-base">
            <tbody>
              {programs.map((p) => (
                <tr key={p.company + p.program} className="border-b border-border align-top">
                  <td className="py-3 pr-4 font-semibold whitespace-nowrap">{p.company}</td>
                  <td className="py-3 pr-4">{p.program}</td>
                  <td className="py-3 tabular-nums text-right whitespace-nowrap">{p.lastWindow}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="py-14 md:py-16">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl flex flex-wrap gap-3">
          <Link to="/resources" className="inline-flex items-center gap-2 bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            Prep Library <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/resources#talk-to-an-officer" className="inline-flex items-center gap-2 border border-border bg-card px-5 py-3 font-semibold hover:border-primary transition-colors">
            Book an officer
          </Link>
          <a href={SLACK_INVITE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-border bg-card px-5 py-3 font-semibold hover:border-primary transition-colors">
            Ask in the PMA Slack <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
};

export default PathPage;
