import { useState } from "react";
import { ArrowRight } from "lucide-react";

const CONTACT_EMAIL = "pm-assoc@byu.edu";

const WAYS = [
  {
    id: "career-fair",
    name: "Recruit at the career fair",
    when: "October",
    detail: "Meet BYU students recruiting for product internships and new grad roles, in one room, right in peak recruiting season.",
  },
  {
    id: "speak",
    name: "Speak at a PMA night",
    when: "Fall and winter, every other Wednesday",
    detail: "Talk about how product works at your company, run a workshop, or sit on a panel. Info sessions count too.",
  },
  {
    id: "visit",
    name: "Host a company visit",
    when: "Spring, plus one-off visits",
    detail: "A group of PMA students comes to your office to meet your product team. Awardco and Capital One have hosted recently.",
  },
  {
    id: "project",
    name: "Bring a real problem",
    when: "One semester, or one hackathon weekend",
    detail: "A student team scopes, prototypes, and demos an AI-built fix for a product problem you hand them. Or sponsor a hackathon challenge.",
  },
  {
    id: "post-role",
    name: "Share a PM role",
    when: "Any time",
    detail: "Tell us about a product internship or entry level role and we'll get it in front of students who are ready for it.",
  },
  {
    id: "sponsor",
    name: "Sponsor PMA",
    when: "Any time",
    detail: "Fund food, prizes, or travel for a night, the hackathon, or a visit. Your name goes on the event.",
  },
];

const RECENT = [
  { date: "Nov 2026", what: "Awardco office visit" },
  { date: "Nov 2026", what: "Case interview night: build the fix with AI" },
  { date: "Mar 2026", what: "Capital One info night" },
  { date: "Mar 2026", what: "Local company visits" },
  { date: "Feb 2026", what: "AI PM hackathon" },
  { date: "Oct 2025", what: "PMA career fair" },
];

const LOGOS = [
  { name: "Capital One", src: "/img/capitalone-logo.png", zoom: true },
  { name: "Awardco", src: "/img/awardco-logo.png", zoom: true },
  { name: "Google", src: "/img/google-logo.png" },
  { name: "Microsoft", src: "/img/microsoft-logo.jpg" },
  { name: "Salesforce", src: "/img/salesforce-logo.png", zoom: true },
  { name: "Lucid", src: "/img/lucid-logo.jpg" },
  { name: "Podium", src: "/img/podium-logo.png" },
  { name: "Pattern", src: "/img/pattern-logo.png" },
];

const field =
  "mt-1 block w-full border border-input bg-card px-3 py-2.5 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const CompaniesPage = () => {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const interests = WAYS.filter((w) => picked.includes(w.id)).map((w) => `- ${w.name}`);
    const body = [
      `Name: ${f.get("name")}`,
      `Company: ${f.get("company")}`,
      `Email: ${f.get("email")}`,
      "",
      "Interested in:",
      ...(interests.length ? interests : ["- Not sure yet"]),
      "",
      String(f.get("message") || ""),
    ].join("\n");
    const subject = `Partnering with PMA: ${f.get("company")}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="bg-background text-foreground">
      <section className="pt-28 md:pt-40 pb-14 md:pb-20 border-b border-border">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <p className="text-sm md:text-base font-semibold text-secondary">For companies</p>
          <h1 className="mt-3 text-5xl md:text-7xl font-extrabold leading-[1.0] tracking-tight max-w-4xl">
            Meet BYU's product students.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-foreground/80 max-w-2xl">
            PMA is where BYU students who want to be product managers learn the craft and recruit. Strategy, IS, CS,
            design, and business majors who build things. Here's how to work with them.
          </p>
          <a
            href="#get-in-touch"
            className="mt-8 inline-flex items-center gap-2 bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Get in touch <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-extrabold">Ways to work with PMA</h2>
          <ol className="mt-10 grid gap-px bg-border border border-border md:grid-cols-2 lg:grid-cols-3">
            {WAYS.map((w) => (
              <li key={w.id} id={w.id} className="bg-card p-6 md:p-8 scroll-mt-24">
                <h3 className="text-xl md:text-2xl font-bold">{w.name}</h3>
                <p className="mt-1 text-sm font-semibold text-secondary">{w.when}</p>
                <p className="mt-3 text-foreground/75">{w.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/60 border-y border-border">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl grid gap-12 md:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold">Recently with PMA</h2>
            <ul className="mt-8 border-t border-border">
              {RECENT.map((r) => (
                <li key={r.what} className="flex gap-6 border-b border-border py-3">
                  <span className="w-20 shrink-0 text-sm tabular-nums text-muted-foreground pt-0.5">{r.date}</span>
                  <span className="font-medium">{r.what}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold">Where our students work</h2>
            <ul className="mt-8 grid grid-cols-2 sm:grid-cols-4 border-l border-t border-border">
              {LOGOS.map((l) => (
                <li key={l.name} className="border-r border-b border-border bg-card flex items-center justify-center h-24 p-4 overflow-hidden">
                  <img src={l.src} alt={l.name} loading="lazy" className={`max-h-full max-w-full object-contain ${"zoom" in l && l.zoom ? "scale-[1.7]" : ""}`} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="get-in-touch" className="py-16 md:py-24 scroll-mt-16">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-extrabold">Get in touch</h2>
          <p className="mt-3 text-foreground/80">
            Tell us what you're interested in. This opens an email to the PMA presidency at{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-secondary hover:underline">
              {CONTACT_EMAIL}
            </a>
            , and we reply within a few days.
          </p>
          <form onSubmit={submit} className="mt-10 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Your name
                <input name="name" required autoComplete="name" className={field} />
              </label>
              <label className="block text-sm font-semibold">
                Company
                <input name="company" required autoComplete="organization" className={field} />
              </label>
            </div>
            <label className="block text-sm font-semibold">
              Work email
              <input name="email" type="email" required autoComplete="email" className={field} />
            </label>
            <fieldset>
              <legend className="text-sm font-semibold">What are you interested in?</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {WAYS.map((w) => (
                  <label
                    key={w.id}
                    className={`flex cursor-pointer items-center gap-3 border px-4 py-3 text-base transition-colors ${
                      picked.includes(w.id) ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    <input type="checkbox" checked={picked.includes(w.id)} onChange={() => toggle(w.id)} className="h-4 w-4 accent-[hsl(var(--primary))]" />
                    {w.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block text-sm font-semibold">
              Anything else? <span className="font-normal text-muted-foreground">(timing, roles, ideas)</span>
              <textarea name="message" rows={4} className={field} />
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Write the email <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default CompaniesPage;
