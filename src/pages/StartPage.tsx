import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { WhatIsPM } from "@/components/discover/DiscoverContent";
import { PathsIntoPM, StudentFAQ } from "@/components/students/StudentsContent";

const TRY_IT = [
  {
    title: "Come to one PMA night",
    detail: "Every other Wednesday at 6 in the TNRB. Working PMs, recruiting workshops, hands-on AI building. No sign-up or dues.",
    to: "/events",
    label: "See events",
  },
  {
    title: "Build one small thing",
    detail: "Pick a problem you or your friends have, build a rough fix with an AI tool in a weekend, and get five people to use it. If you liked deciding what to build more than building it, that's a PM signal.",
    to: "/resources?q=build",
    label: "Build with AI",
  },
  {
    title: "Watch a real PM interview",
    detail: "A 30 minute mock interview shows you how PMs think better than any job description does.",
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
          Is PM for me?
        </p>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight max-w-3xl">Is product management for you?</h1>
        <p className="mt-5 text-lg md:text-xl text-foreground/80 max-w-2xl">
          A product manager decides what gets built, why, and for whom, then works with engineers and designers until
          it's real. Entry level PMs in the US typically earn $100K to $185K (Levels.fyi, 2026). Here's how to find out
          if it fits you before you spend a year recruiting for it.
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
        <h2 className="text-3xl md:text-4xl font-extrabold">Decided to go for it?</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Link to="/internship" className="group flex items-center justify-between border border-primary-foreground/30 p-6 hover:bg-primary-foreground hover:text-primary transition-colors">
            <span className="text-xl font-bold">I want a PM internship</span>
            <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          <Link to="/full-time" className="group flex items-center justify-between border border-primary-foreground/30 p-6 hover:bg-primary-foreground hover:text-primary transition-colors">
            <span className="text-xl font-bold">I want a full-time PM job</span>
            <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>

    <StudentFAQ />
  </div>
);

export default StartPage;
