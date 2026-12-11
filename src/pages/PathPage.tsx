import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import YearRail from "@/components/paths/YearRail";
import {
  KEY_PROGRAMS,
  MONTH_NAMES_LONG,
  PATHS,
  SCHOOL_YEARS,
  currentPhase,
  type PathId,
  type PathTask,
} from "@/lib/paths";
import { PLAYBOOK_DECK_URL } from "@/lib/apmPlaybook";

const TaskLink = ({ task }: { task: PathTask }) => {
  if (!task.to && !task.href) return null;
  const label = task.linkLabel ?? "Open";
  const className =
    "inline-flex items-center gap-1 text-sm font-semibold text-secondary underline-offset-4 hover:underline whitespace-nowrap";
  return task.href ? (
    <a href={task.href} target="_blank" rel="noopener noreferrer" className={className}>
      {label}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  ) : (
    <Link to={task.to!} className={className}>
      {label}
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
};

const PathPage = ({ pathId }: { pathId: PathId }) => {
  const path = PATHS[pathId];
  const other = PATHS[pathId === "internship" ? "full-time" : "internship"];
  const month = new Date().getMonth() + 1;
  const now = useMemo(() => currentPhase(path, month), [path, month]);
  const [year, setYear] = useState<string | null>(null);
  const programs = KEY_PROGRAMS.filter((p) => p.track === pathId || p.track === "both");

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <section className="pt-28 md:pt-36 pb-10 border-b border-border">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <p className="text-sm font-semibold text-secondary mb-3">
            <Link to="/" className="hover:underline">Home</Link>
            <span className="text-muted-foreground"> / </span>
            {path.name} path
          </p>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight max-w-3xl">
            {path.headline}
          </h1>
          <p className="mt-5 text-lg md:text-xl text-foreground/80 max-w-2xl">{path.summary}</p>
          <p className="mt-3 text-base text-muted-foreground">{path.whoFor}</p>

          {pathId === "internship" && (
            <div className="mt-8">
              <p className="text-sm font-semibold mb-3">What year are you?</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Your school year">
                {SCHOOL_YEARS.map((y) => (
                  <button
                    key={y.id}
                    type="button"
                    role="radio"
                    aria-checked={year === y.id}
                    onClick={() => setYear(year === y.id ? null : y.id)}
                    className={`px-4 py-2 text-sm font-medium border rounded-md transition-colors ${
                      year === y.id
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card border-border hover:border-primary"
                    }`}
                  >
                    {y.label}
                  </button>
                ))}
              </div>
              {year && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed border-l-2 border-primary pl-4">
                  {SCHOOL_YEARS.find((y) => y.id === year)!.advice}
                  {year === "senior" && (
                    <>
                      {" "}
                      <Link to="/full-time" className="font-semibold text-secondary underline-offset-4 hover:underline">
                        See the full-time path
                      </Link>
                      .
                    </>
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Right now */}
      <section className="py-12 md:py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <p className="text-sm font-semibold text-primary-foreground/70">
            It's {MONTH_NAMES_LONG[month - 1]}. Here's what to do now:
          </p>
          <h2 className="mt-2 text-3xl md:text-4xl font-extrabold">{now.title}</h2>
          <p className="mt-3 max-w-2xl text-primary-foreground/85">{now.why}</p>
          <ul className="mt-6 space-y-3 max-w-3xl">
            {now.tasks.map((t) => (
              <li key={t.text} className="flex gap-3">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-primary-foreground" aria-hidden="true" />
                <span>
                  {t.text}
                  {(t.to || t.href) && (
                    <>
                      {" "}
                      {t.to ? (
                        <Link to={t.to} className="font-semibold underline underline-offset-4 decoration-primary-foreground/40 hover:decoration-primary-foreground whitespace-nowrap">
                          {t.linkLabel}
                        </Link>
                      ) : (
                        <a href={t.href} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4 whitespace-nowrap">
                          {t.linkLabel}
                        </a>
                      )}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The year */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-extrabold">The whole year</h2>
          <p className="mt-2 text-muted-foreground max-w-2xl">
            Shown in school-year order. Each block is a phase. Click one to jump to it.
          </p>
          <div className="mt-10">
            <YearRail
              path={path}
              month={month}
              activePhaseId={now.id}
              onSelect={(id) => document.getElementById(`phase-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
            />
          </div>

          <ol className="mt-12 divide-y divide-border border-y border-border">
            {path.phases.map((phase, i) => {
              const isNow = phase.id === now.id;
              return (
                <li key={phase.id} id={`phase-${phase.id}`} className="scroll-mt-24 py-8 md:grid md:grid-cols-[12rem_1fr] md:gap-10">
                  <div className="mb-3 md:mb-0">
                    <p className="text-sm tabular-nums text-muted-foreground">Step {i + 1}</p>
                    <p className="font-heading text-lg font-bold">{phase.when}</p>
                    {isNow && (
                      <span className="mt-2 inline-block bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                        You are here
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold">{phase.title}</h3>
                    <p className="mt-2 text-foreground/75 max-w-2xl">{phase.why}</p>
                    <ul className="mt-5 space-y-3">
                      {phase.tasks.map((t) => (
                        <li key={t.text} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 border-l-2 border-border pl-4">
                          <span>{t.text}</span>
                          <TaskLink task={t} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Dates */}
      <section className="py-14 md:py-20 bg-muted/60 border-y border-border">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-extrabold">Application windows to know</h2>
          <p className="mt-2 text-muted-foreground max-w-2xl">
            From the last cycle. Some were open for less than two weeks, so set alerts. Dates move every year, so
            check the company's site and{" "}
            <a href="https://apmlist.org/apm-calendar" target="_blank" rel="noopener noreferrer" className="font-semibold text-secondary hover:underline">
              APM List
            </a>
            .
          </p>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full text-left text-sm md:text-base">
              <thead>
                <tr className="border-b-2 border-primary">
                  <th scope="col" className="py-2 pr-4 font-semibold">Company</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Program</th>
                  <th scope="col" className="py-2 font-semibold">Last window</th>
                </tr>
              </thead>
              <tbody>
                {programs
                  .slice()
                  .sort((a, b) => ((a.opensMonth + 4) % 12) - ((b.opensMonth + 4) % 12))
                  .map((p) => (
                    <tr key={p.company + p.program} className="border-b border-border align-top">
                      <td className="py-3 pr-4 font-semibold whitespace-nowrap">{p.company}</td>
                      <td className="py-3 pr-4">
                        {p.program}
                        {p.note && <span className="block text-xs text-muted-foreground">{p.note}</span>}
                      </td>
                      <td className="py-3 tabular-nums whitespace-nowrap">{p.lastWindow}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            No formal APM program in Utah? Right. Most Utah companies hire junior PMs directly, when a team needs one.
            That's why the coffee chats matter.
          </p>
        </div>
      </section>

      {/* Go deeper */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl grid gap-8 md:grid-cols-3">
          <div>
            <h2 className="text-xl font-bold">Prep library</h2>
            <p className="mt-2 text-muted-foreground">The APM Playbook, mock interview videos, and every resource we recommend.</p>
            <Link to="/resources" className="mt-3 inline-flex items-center gap-1 font-semibold text-secondary hover:underline">
              Open the library <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div>
            <h2 className="text-xl font-bold">Talk to an officer</h2>
            <p className="mt-2 text-muted-foreground">PMA officers have been through recruiting. Book a time for resume or recruiting help.</p>
            <Link to="/resources#talk-to-an-officer" className="mt-3 inline-flex items-center gap-1 font-semibold text-secondary hover:underline">
              Book an officer <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div>
            <h2 className="text-xl font-bold">The workshop deck</h2>
            <p className="mt-2 text-muted-foreground">Nathan McCauley's "Breaking into Big Tech PM" deck, which this plan is built on.</p>
            <a href={PLAYBOOK_DECK_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 font-semibold text-secondary hover:underline">
              Download the PDF <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="container mx-auto px-4 md:px-6 max-w-5xl mt-14 pt-8 border-t border-border">
          <Link to={`/${other.id}`} className="group inline-flex items-center gap-2 text-lg font-bold">
            Looking for the {other.name.toLowerCase()} path instead?
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default PathPage;
