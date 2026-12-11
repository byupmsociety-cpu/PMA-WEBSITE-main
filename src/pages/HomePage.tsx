import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { INTERNSHIP_PATH, MONTH_NAMES_LONG, currentPhase } from "@/lib/paths";
import { LUMA_EMBED_URL, LUMA_URL, SLACK_INVITE_URL } from "@/lib/links";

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

const HomePage = () => {
  const month = new Date().getMonth() + 1;
  const now = currentPhase(INTERNSHIP_PATH, month);

  const doors = [
    { to: "/internship", label: "I want a PM internship or job", hint: `${MONTH_NAMES_LONG[month - 1]}: ${now.title.split(".")[0]}` },
    { to: "/start", label: "I want to learn more about PM", hint: "What PMs do and how to try it" },
    { to: "/companies", label: "I want to partner with PMA", hint: "Recruit, speak, host, or sponsor" },
  ];

  return (
    <div className="bg-background text-foreground">
      <section className="pt-28 md:pt-36 pb-16 md:pb-24">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:items-start">
          <div>
            <p className="text-sm md:text-base font-semibold text-secondary">BYU Product Management Association</p>
            <h1 className="mt-3 text-5xl md:text-7xl font-extrabold leading-[1.0] tracking-tight">
              Get into product management.
            </h1>
            <p className="mt-5 text-lg md:text-xl text-foreground/80 max-w-xl">
              Free for every BYU student. No dues, no sign-in.
            </p>

            <ul className="mt-10 border-t-2 border-primary">
              {doors.map((d) => (
                <li key={d.to} className="border-b border-border">
                  <Link
                    to={d.to}
                    className="group flex items-center justify-between gap-6 py-5 md:py-6 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:bg-primary/[0.05] transition-colors"
                  >
                    <span>
                      <span className="block font-heading text-2xl md:text-3xl font-extrabold tracking-tight">{d.label}</span>
                      <span className="mt-1 block text-sm md:text-base text-muted-foreground">{d.hint}</span>
                    </span>
                    <ArrowRight className="h-7 w-7 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold">Come to a PMA night</h2>
            <p className="mt-1 text-muted-foreground">Every other Wednesday at 6, TNRB. Anyone can come.</p>
            <iframe
              src={LUMA_EMBED_URL}
              title="Upcoming BYU PMA events"
              className="mt-5 w-full h-[360px] md:h-[400px] border border-border bg-card"
              loading="lazy"
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={SLACK_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Join the Slack <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={LUMA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-border bg-card px-5 py-3 font-semibold hover:border-primary transition-colors"
              >
                Follow the calendar <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 border-t border-border">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <h2 className="text-2xl md:text-3xl font-extrabold">Where PMA students have landed</h2>
          <ul className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 border-l border-t border-border">
            {PLACEMENTS.map((p) => (
              <li key={p.name} className="border-r border-b border-border bg-card flex items-center justify-center h-24 md:h-28 p-5 overflow-hidden">
                <img src={p.src} alt={p.name} loading="lazy" className={`max-h-full max-w-full object-contain ${p.zoom ? "scale-[1.7]" : ""}`} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
