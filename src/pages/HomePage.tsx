import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import YearRail from "@/components/paths/YearRail";
import { FULL_TIME_PATH, INTERNSHIP_PATH, MONTH_NAMES_LONG, currentPhase } from "@/lib/paths";

const LUMA_URL = "https://luma.com/byu-pma";

const PLACEMENTS = [
  { name: "Google", src: "/img/google-logo.png" },
  { name: "Microsoft", src: "/img/microsoft-logo.jpg" },
  { name: "Capital One", src: "/img/capitalone-logo.png", zoom: true },
  { name: "Salesforce", src: "/img/salesforce-logo.png", zoom: true },
  { name: "Walmart", src: "/img/walmart-logo.png", zoom: true },
  { name: "Lucid", src: "/img/lucid-logo.jpg" },
  { name: "Pattern", src: "/img/pattern-logo.png" },
  { name: "Podium", src: "/img/podium-logo.png" },
  { name: "Entrata", src: "/img/entrata-logo.png" },
  { name: "Awardco", src: "/img/awardco-logo.png", zoom: true },
];

const YEAR = [
  { season: "Fall", name: "Career fair", detail: "Recruiters hiring product interns, in one room in October." },
  { season: "Winter", name: "Hackathon", detail: "Turn an idea into a working product in a weekend, judged by PMs." },
  { season: "Spring", name: "Company visits", detail: "On-site with product teams in Utah and Silicon Valley." },
];

const HomePage = () => {
  const month = new Date().getMonth() + 1;
  const monthName = MONTH_NAMES_LONG[month - 1];
  const internNow = currentPhase(INTERNSHIP_PATH, month);
  const fullTimeNow = currentPhase(FULL_TIME_PATH, month);

  const doors = [
    { to: "/internship", label: "I want a PM internship", now: internNow.title },
    { to: "/full-time", label: "I want a full-time PM job", now: fullTimeNow.title },
    { to: "/start", label: "I'm not sure PM is for me", now: "Three ways to try it before you commit" },
  ];

  return (
    <div className="bg-background text-foreground">
      {/* Hero: the three doors */}
      <section className="pt-28 md:pt-40 pb-16 md:pb-24">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <p className="text-sm md:text-base font-semibold text-secondary">BYU Product Management Association</p>
          <h1 className="mt-3 text-5xl md:text-7xl font-extrabold leading-[1.0] tracking-tight max-w-4xl">
            Get into product management.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-foreground/80 max-w-2xl">
            A month-by-month plan for landing a PM internship or job, from BYU students who've done it. Free and open to
            every student. No dues, no sign-in.
          </p>

          <div className="mt-12 md:mt-16">
            <p className="text-sm font-semibold text-muted-foreground mb-3">What are you after?</p>
            <ul className="border-t-2 border-primary">
              {doors.map((d) => (
                <li key={d.to} className="border-b border-border">
                  <Link
                    to={d.to}
                    className="group grid gap-1 py-6 md:py-7 md:grid-cols-[1fr_auto] md:items-center md:gap-8 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:bg-primary/[0.05] transition-colors"
                  >
                    <span className="flex items-center justify-between gap-4">
                      <span className="font-heading text-2xl md:text-4xl font-extrabold tracking-tight">{d.label}</span>
                      <ArrowRight className="h-7 w-7 md:hidden shrink-0" aria-hidden="true" />
                    </span>
                    <span className="flex items-center gap-4 text-sm md:text-base text-muted-foreground md:text-right">
                      <span>
                        <span className="font-semibold text-foreground">{d.to === "/start" ? "Start" : `In ${monthName}`}:</span>{" "}
                        {d.now}
                      </span>
                      <ArrowRight className="hidden md:block h-7 w-7 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/companies"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-secondary hover:underline underline-offset-4"
            >
              Hiring or partnering? See what PMA offers companies
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* The recruiting year */}
      <section className="py-16 md:py-20 bg-muted/60 border-y border-border">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl md:grid md:grid-cols-[1fr_1.4fr] md:gap-14 md:items-end">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold">PM recruiting runs on a calendar.</h2>
            <p className="mt-4 text-foreground/80">
              Most internship applications open August to October, a year ahead. Some close in under two weeks. The
              students who land offers started the winter before. Our plan tells you where you are and what to do now.
            </p>
            <Link to="/internship" className="mt-5 inline-flex items-center gap-1 font-semibold text-secondary hover:underline">
              See the internship year <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-12 md:mt-0">
            <YearRail path={INTERNSHIP_PATH} month={month} activePhaseId={internNow.id} />
            <p className="mt-4 text-sm text-muted-foreground">
              The internship year, starting in September. The dark block is the phase you're in now: {internNow.title.toLowerCase()}.
            </p>
          </div>
        </div>
      </section>

      {/* Proof */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-extrabold">Where PMA students have landed</h2>
          <ul className="mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 border-l border-t border-border">
            {PLACEMENTS.map((p) => (
              <li key={p.name} className="border-r border-b border-border bg-card flex items-center justify-center h-24 md:h-28 p-5 overflow-hidden">
                <img src={p.src} alt={p.name} loading="lazy" className={`max-h-full max-w-full object-contain ${"zoom" in p && p.zoom ? "scale-[1.7]" : ""}`} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The club year */}
      <section className="py-16 md:py-20 border-t border-border">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <div className="md:flex md:items-end md:justify-between gap-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold">Come to a PMA night</h2>
              <p className="mt-3 text-foreground/80 max-w-2xl">
                Every other Wednesday at 6 in the TNRB: working PMs, recruiting workshops, and hands-on AI building. Anyone
                can come.
              </p>
            </div>
            <div className="mt-6 md:mt-0 flex flex-wrap gap-3 shrink-0">
              <a
                href={LUMA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Follow the calendar <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link to="/events" className="inline-flex items-center gap-2 border border-border px-5 py-3 font-semibold hover:border-primary transition-colors">
                All events
              </Link>
            </div>
          </div>
          <ol className="mt-12 grid gap-px bg-border md:grid-cols-3 border border-border">
            {YEAR.map((y) => (
              <li key={y.name} className="bg-card p-6 md:p-8">
                <p className="text-sm font-semibold text-secondary">{y.season}</p>
                <h3 className="mt-1 text-2xl font-bold">{y.name}</h3>
                <p className="mt-2 text-foreground/75">{y.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Companies */}
      <section className="py-16 md:py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl md:flex md:items-center md:justify-between gap-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold">Hiring product people?</h2>
            <p className="mt-3 text-primary-foreground/85 max-w-2xl">
              Recruit at the career fair, speak at a PMA night, host a company visit, or bring a real problem to a student
              team.
            </p>
          </div>
          <Link
            to="/companies"
            className="mt-6 md:mt-0 shrink-0 inline-flex items-center gap-2 bg-primary-foreground px-6 py-3 font-semibold text-primary hover:bg-primary-foreground/90 transition-colors"
          >
            Partner with PMA <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
