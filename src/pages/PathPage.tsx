import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { MONTH_NAMES, PATHS, SCHOOL_YEARS, currentPhase, type PathId, type PathPhase, type PathTask } from "@/lib/paths";
import { SLACK_INVITE_URL } from "@/lib/links";
import Timeline from "@/components/paths/Timeline";

const monthRange = (p: PathPhase) => {
  const first = MONTH_NAMES[p.months[0] - 1];
  const last = MONTH_NAMES[p.months[p.months.length - 1] - 1];
  return p.months.length === 1 ? first : `${first} – ${last}`;
};

/** Up to three distinct links from a phase's tasks, shown as small chips. */
const phaseLinks = (p: PathPhase) => {
  const seen = new Set<string>();
  return p.tasks.filter((t): t is PathTask & { linkLabel: string } => {
    if (!t.linkLabel || !(t.to || t.href) || seen.has(t.linkLabel)) return false;
    seen.add(t.linkLabel);
    return true;
  }).slice(0, 3);
};

const PathPage = ({ pathId }: { pathId: PathId }) => {
  const path = PATHS[pathId];
  const now = currentPhase(path, new Date().getMonth() + 1);
  const start = path.phases.findIndex((p) => p.id === now.id);
  const ordered = [...path.phases.slice(start), ...path.phases.slice(0, start)];
  const [year, setYear] = useState<string | null>(null);

  return (
    <div className="bg-background text-foreground">
      <section className="pt-28 md:pt-36 pb-12">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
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

          {pathId === "internship" && (
            <div className="mt-6 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Your school year">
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

      {/* The year, one card per stretch, starting now */}
      <section className="pb-16 md:pb-24">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <h2 className="text-sm font-semibold text-muted-foreground mb-6">Your next 12 months</h2>
          <div className="mb-12 md:mb-14">
            <Timeline path={path} today={new Date()} />
          </div>
          <ol className={`grid gap-3 md:gap-4 sm:grid-cols-2 ${ordered.length - 1 >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {ordered.map((p, i) => {
              const isNow = i === 0;
              return (
                <li
                  key={p.id}
                  id={`phase-${p.id}`}
                  className={`scroll-mt-28 flex flex-col p-6 md:p-7 border ${
                    isNow ? "bg-primary text-primary-foreground border-primary sm:col-span-full" : "bg-card border-border"
                  }`}
                >
                  <p className={`text-sm font-semibold ${isNow ? "text-primary-foreground/75" : "text-secondary"}`}>
                    {isNow ? "Now · " : ""}
                    {monthRange(p)}
                    {!isNow && /semester|term|senior year/i.test(p.when) ? ` · ${p.when}` : ""}
                  </p>
                  <h3 className={`mt-2 font-extrabold leading-tight ${isNow ? "text-3xl md:text-4xl" : "text-2xl"}`}>{p.title}</h3>
                  <p className={`mt-3 max-w-xl ${isNow ? "text-lg text-primary-foreground/90" : "text-foreground/75"}`}>{p.focus}</p>
                  {phaseLinks(p).length > 0 && (
                    <div className="mt-auto pt-5 flex flex-wrap gap-2">
                      {phaseLinks(p).map((t) => {
                        const cls = `inline-flex items-center gap-1 px-3 py-1.5 text-sm font-semibold border transition-colors ${
                          isNow
                            ? "border-primary-foreground/40 hover:bg-primary-foreground hover:text-primary"
                            : "border-border hover:border-primary text-secondary"
                        }`;
                        return t.href ? (
                          <a key={t.linkLabel} href={t.href} target="_blank" rel="noopener noreferrer" className={cls}>
                            {t.linkLabel} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : (
                          <Link key={t.linkLabel} to={t.to!} className={cls}>
                            {t.linkLabel}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* When big companies open */}
      <section className="py-14 md:py-16 bg-muted/60 border-y border-border">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl md:flex md:items-center md:justify-between gap-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl md:text-3xl font-extrabold">When do big companies open?</h2>
            <p className="mt-3 text-foreground/80">
              {pathId === "internship"
                ? "Mostly July through September. Salesforce and Capital One go first in July, Meta in August, Google in September. Some close in under two weeks."
                : "APM programs open September through November, Google and Meta included. A second wave (Atlassian, Visa, Instacart) runs January to March. Some close in a week."}{" "}
              APM List tracks the exact dates.
            </p>
          </div>
          <a
            href="https://apmlist.org/apm-calendar"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 md:mt-0 shrink-0 inline-flex items-center gap-2 bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Open APM List <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="py-14 md:py-16">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl flex flex-wrap gap-3">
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
