# Changelog

Notable changes to the BYU PMA website. Newest first.

## 2026-12-11 (round 4)

### Added
- **A real timeline on the path pages.** Above the season cards, a horizontal line runs across the next 12 months from today. Month ticks sit below it, each stretch is a labeled bar above it, and "You are here" marks the start. Clicking a bar jumps to its card. On phones it scrolls sideways. Lives in `src/components/paths/Timeline.tsx`, with a new `short` label per phase in `src/lib/paths.ts`.

## 2026-12-11 (round 3)

### Changed
- **Path pages are season cards, not a list.** Each stretch of the year is one card: months, a title, one sentence of focus (new `focus` field in `src/lib/paths.ts`) and up to three links. The card for right now is full width and navy, and the rest follow in order. The detailed task lists stay in the data and in `llms-full.txt`.
- **The application windows table is gone.** In its place is one line on when big companies open, plus a button to APM List for exact dates.

## 2026-12-11 (round 2)

### Changed
- **Homepage simplified.** Three doors: "I want a PM internship or job", "I want to learn more about PM" and "I want to partner with PMA". The Luma calendar of upcoming events sits beside them with Join the Slack and Follow the calendar. The recruiting-year band, club-year cards and company band are gone; the placement logos stay.
- **Path pages use a plain calendar.** The shaded month rail is replaced by the next 12 months starting today, one row per phase ("December 2026: Keep going", "Jan to Apr 2027: Build something real"), with the current row highlighted. An Internship / Full-time switch sits at the top. Less copy throughout.
- **Join the Slack** button in the header and mobile menu (`src/lib/links.ts` holds the Slack, Luma and contact links).
- **Nav says Partners** instead of Companies; `/partners` redirects to `/companies`. "Is PM for me?" is now "Learn about PM".
- **Removed the finished live events from /events:** the "Ask a question" Slido page (`/events/ask` now redirects to `/events`) and the Nov 11 "Tonight's case" button.

## 2026-12-11

### Changed
- **Redesign around what students and companies came to do.** The homepage now opens with three doors: "I want a PM internship", "I want a full-time PM job" and "I'm not sure PM is for me", each showing what to do this month. A short band explains that PM recruiting runs on a calendar, followed by where PMA students have landed, the club year (career fair, hackathon, company visits) and a company call to action.
- **New path pages, `/internship` and `/full-time`.** A month-by-month plan built on Nathan McCauley's 5-step APM playbook and the recruiting research in `agents/RESEARCH.md`: what to do right now (it reads the current month), the whole school year as a timeline with "you are here", every phase linked to the Prep Library, and last cycle's application windows (Salesforce, Capital One, Meta, Google and others). The internship page asks for the student's year and gives year-specific advice. Content lives in `src/lib/paths.ts`.
- **`/start` ("Is PM for me?")** replaces For Students: what PM is, three ways to try it this month, majors and classes, and the FAQ (two answers updated). `/students`, `/discover` and `/roadmap` redirect.
- **PMA is free and open to everyone.** Paid membership is gone: no dues links, no "Members get more" card or strip, no member lock on partner perks. PMF Labs and Leland+ codes show to everyone (they were already in the public JavaScript). Presidency booking links on `/resources` are public, now under `#talk-to-an-officer`. The Resources page no longer waits for sign-in to load, and it honors `#apm-playbook`, `#practice-interviews` and `#talk-to-an-officer` links.
- **`/companies` rebuilt.** Six ways to work with PMA, each with timing (career fair, speak, company visit, bring a real problem, share a role, sponsor), recent company events, where students work, and a "Get in touch" form that writes a pre-filled email to pm-assoc@byu.edu. The unpaid for-credit internship is no longer pitched up front.
- **Navigation simplified** to Internship, Full-time, Prep Library, Events, Companies and About. "Member login" left the header; officers sign in from the footer. The footer is grouped by Students and PMA.
- **Agent-readable site.** `public/llms.txt` and `public/llms-full.txt` (built by `scripts/build-llms.mjs` on every `npm run build`) give AI agents the site map and the full text of the paths, playbook and resources.
- **Orchestrator agent setup.** `agents/` holds the charter for the PMA orchestrator agent (`ORCHESTRATOR.md`), role briefs, research, a feature audit, a decisions log and a backlog. `docs/context.md` points to it and drops the old Justin-specific workflow.

## 2026-12-09

### Changed
- **Resources search finds interview prep.** Search covers resource titles, descriptions, tips and categories, the public Practice Interviews videos and topics (never the hidden course videos), and the APM Playbook steps and case question types. Every topic word has to match somewhere, with a looser fallback: when a longer search ("how to prepare for a google apm interview") matches little, it also shows results that match most of the words, and says so. Matching ignores case and handles simple word endings ("metric"/"metrics") without chopping short words ("notion" stays "notion", "final" stays "final"); a word still being typed matches the start of longer words once it's 4 letters. Typo tolerance is one letter in short words and two in long ones ("behavorial"), shown as "Showing results for behavioral"; company and tool names like Apple, Notion or Figma are never "corrected" into other words. A synonym list maps student words to library words: case to product sense and strategy, behavioral (and STAR, stakeholder, conflict, weakness, failure, teamwork) to Leadership and Drive, "north star" to metrics, "ab testing" to A/B testing, PRD to product spec, cold email and LinkedIn messages to networking, timeline and "when to apply" to the recruiting calendar, first round, phone screen, onsite and final round to Interview Basics, "why PM" to Leadership and Drive and Breaking Into PM, and ChatGPT, Copilot, Gemini, Replit and Claude to Build with AI. A search for just "pm" or "pm interview" shows a short starter set (Interview Basics, Breaking Into PM, Cracking the PM Interview, Aced and the Playbook's Interview prep step) instead of 60 results. Titles count far more than tip text, and the Resources, Practice Interviews and APM Playbook groups are ordered by their best match, so "resume" leads with the resume step and video. Resources show as compact rows (partner perks keep their lock and members modal), Interview Basics and Breaking Into PM appear as topics, videos show the six most relevant, shortest first ("short" or "quick" sorts by length), and "Show fewer" returns to the group heading. Guide and Playbook results open the right tab, step or case card and move focus to it. While a search has results, Practice Interviews and the Playbook collapse into one "Browse all" link; they show in full when the search is empty or finds nothing, along with popular searches, category chips and Clear search. Clearing (X, Clear search or Escape) or picking a chip returns focus to the search box, a screen reader hears the result count, the page no longer jumps to the top while typing, and the search is kept in the URL as `?q=`. Search approach adapted from case competition PR #8 by Parker Morris, with the no-dead-end idea from PR #6 by Team Dawson. Check it with `npm run check:search` (esbuild is now a declared dev dependency).
- **Resources is public.** Anyone, logged in or not, can browse the full library at `/resources`: the APM Playbook, Practice Interviews, every free resource and the interview guides. The Resources nav link no longer shows a lock.
- **Partner perks stay member-only.** PMF Labs and Leland+ show a lock on their Partner badge and a "Members get access" button for non-members; the logos themselves are no longer dimmed or covered. That button (and the button on any partner or premium card that opens a modal) is a real button with no partner link, so middle-click or "open in new tab" can't skip the modal. The discount codes still only appear for verified members in the partner modal.
- **Partner modal, logged out** now offers Join PMA next to Sign In to View, going to the same BYU Clubs dues page as the "Members get more" card.
- **Presidency contact stays member-only.** Non-members see a "Members get more" card in its place with Member login and Join PMA (Pay Dues), plus the "Already paid?" note for logged-in non-members.
- **Members strip at the top of `/resources`** for non-members: one line under the search naming the member perks, with Member login (logged out only) and Join PMA links, so phones don't have to scroll past the library to find it.
- **Homepage hero** shows a "Browse Resources" button next to "Join BYU PMA" for logged-out visitors and non-members.
- **Sign in page** copy now reads "Sign in to unlock member perks".
- **Resources feedback form** (now public) drops submissions that fill a hidden honeypot field or arrive under 3 seconds after the form loads. The sender still sees the thank-you message.

### Added
- **Sixth Sense** (https://sixth-sense.app/today) in PM Interview Prep: daily three-minute reps on real product decisions to build product taste. Its card image is a plain wordmark card.

### Removed
- **Homepage banner** for the Nov 11 case interview night. The `/events/case-interview` page stays, linked from Events.
- `LockedResourcesView`, the members-only teaser that used to replace the whole page.

## 2026-11-13

### Changed
- **Paid member access** synced from the BYU Clubs export (35 paid; 2 new emails added to the approved list).
- **Auth emails** now go through Resend (`noreply@danielwait.com`, up to 100 an hour) instead of Supabase's built-in mailer (about 2 an hour). Auth `site_url` is now `https://product.byu.edu` and it's an allowed redirect.

### Added
- `docs/paid-member-sync.md`: how to sync paid members, announce access and manage the auth email setup.

## 2026-11-11

### Added
- **Case interview page** at `/events/case-interview` for Case Interview: Build the Fix with AI. A heading, short intro, Nate's note about the event and a "Start the case" button to the case site (https://pma-case-competition.vercel.app/case), which has the full brief and instructions. Linked from the top of the Events page. `/case-competition` redirects to it.
- **Homepage banner** under the navigation linking to the case interview page for tonight's activity. Remove after the event.

## 2026-11-10

### Added
- **Case interview submissions** at `/submit`: teams from Case Interview: Build the Fix with AI submit their team name, members, track, problem and a link to their work. No sign in needed. Entries go to the `case_submissions` table, which only admins can read (view them in the Supabase table editor).

## 2026-10-29

### Added
- **Practice Interviews** section on the Resources page, right under the APM Playbook. Has 55 public videos from Aced (formerly Exponent) in 8 topics, with "Start here" picks first.
- **Interview guides** for six round types (Product Sense, Product Strategy, Analytical and Execution, Estimation, Leadership and Drive, Technical). Each covers what the round tests, where it shows up, how to approach it, what works, and what hurts. Written by PMA from public information.
- The APM Playbook's Interviews step links to Practice Interviews.
- **Portfolio Factory** (BYU IS Careers' portfolio website guide) added to Build with AI and linked from the APM Playbook's Experience step.
- **Resources feedback card** at the bottom of Resources: a 1 to 5 rating plus an optional "How can we be more helpful?" comment. Visitors don't need to sign in. Officers see responses at `/admin/feedback`.

### Changed
- The "Mock Interview Videos" category is gone. Its five videos now live in Practice Interviews.
- `user_feedback` now accepts anonymous `rating` entries and records the `page` they came from (migration `20261029120000_feedback_ratings`).

### Notes
- 44 unlisted videos from the Aced PM course are recorded in `src/lib/videoLibrary.ts` (`fromCourse: true`). They're hidden from the site on purpose.

## 2026-10-26

### Changed
- Moved to a new Supabase project (`eekhwyjcivruiqmtdeeq`). Public content, images, and the approved member list were copied over. Member accounts and private data from the old project could not be migrated, so members sign up again.

## 2026-10-09

### Added
- The APM Playbook on the Resources page, built from Nathan McCauley's workshop deck.
- Curated member resources: 5 categories, each resource with tips. Content lives in `src/lib/resources.ts`.

## 2026-10-05

### Added
- Live event Q&A page at `/events/ask` with a Slido QR code, linked from the events page.
