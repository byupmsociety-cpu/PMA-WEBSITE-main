import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { WhatIsPM } from "@/components/discover/DiscoverContent";
import { PathsIntoPM, StudentFAQ } from "@/components/students/StudentsContent";

const TRY_IT = [
  {
    title: "Come to one PMA night",
    detail: "Every other Wednesday at 6, TNRB. No sign-up, no dues.",
    to: "/events",
    label: "See events",
  },
  {
    title: "Build one small thing",
    detail: "Fix a real problem with an AI tool in a weekend. If deciding what to build was the fun part, that's a PM signal.",
    to: "/resources?q=build",
    label: "Build with AI",
  },
  {
    title: "Watch a real PM interview",
    detail: "See how PMs think in 30 minutes.",
    to: "/resources#practice-interviews",
    label: "Practice interviews",
  },
];

const StartPage = () => (
  <div className="bg-background text-foreground">
    <section className="pt-28 md:pt-36 pb-14 border-b border-border">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <p className="text-sm font-semibold text-secondary mb-3">
          <Link to="/" className="hover:underline">Home</Link>
          <span className="text-muted-foreground"> / </span>
          Learn about PM
        </p>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight max-w-3xl">Learn about product management</h1>
        <p className="mt-5 text-lg md:text-xl text-foreground/80 max-w-2xl">
          PMs decide what gets built, why, and for whom. Entry level pay is typically $100K to $185K (Levels.fyi, 2026).
        </p>
      </div>
    </section>

    <WhatIsPM />

    <section className="py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-extrabold">Three ways to try it this month</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {TRY_IT.map((t, i) => (
            <li key={t.title}>
              <p className="font-heading text-5xl font-extrabold text-primary/20 tabular-nums">{i + 1}</p>
              <h3 className="mt-2 text-xl font-bold">{t.title}</h3>
              <p className="mt-2 text-foreground/75">{t.detail}</p>
              <Link to={t.to} className="mt-3 inline-flex items-center gap-1 font-semibold text-secondary hover:underline">
                {t.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <PathsIntoPM />

    <section className="py-16 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-extrabold">Ready to go for it?</h2>
        <Link to="/internship" className="group mt-6 inline-flex items-center gap-3 border border-primary-foreground/40 px-6 py-4 text-xl font-bold hover:bg-primary-foreground hover:text-primary transition-colors">
          See the internship and job plan
          <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </div>
    </section>

    <StudentFAQ />
  </div>
);

export default StartPage;
