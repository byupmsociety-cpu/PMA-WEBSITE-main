# Decisions log

Newest first. Each entry gives the decision, the reason, and who decided it. Don't reopen an entry without new evidence.

## 2026-12-11: Jobs-to-be-done redesign (decided by Daniel Wait, VP of Tech)

- **PMA is free and open to the public. There is no paid membership.** The value is in showing up and in the content, not in a gated portal. All `is_pma_member` gating and "Pay Dues" calls to action come out.
- **Students never need to sign in for the main paths.** Sign-in stays optional. It's used by admins and to reveal partner discount codes (PM Labs, Leland), which partners gave to PMA students and which shouldn't be on the open web.
- **The homepage is organized around three doors:** "I want an internship", "I want a full-time PM job", and "I'm a company". A short "Is PM for me?" sits alongside them.
- **`/students` merges into a new `/start` page ("Is PM for me?").** The old URL redirects.
- **New `/internship` and `/full-time` path pages.** They are timelines by school year and by month, built on Nate McCauley's 5-step APM playbook (`src/lib/apmPlaybook.ts`, `public/docs/breaking-into-apm.pdf`) and the researched recruiting calendar (`agents/RESEARCH.md`). The playbook stays the backbone.
- **`/resources` stays as the Prep Library,** with the playbook, Practice Interviews and search. The path pages link into it rather than copying it.
- **Presidency booking links are public.** Personal phone numbers are not shown publicly.
- **"Member login" is removed from the main nav.** Sign-in moves to the footer.
- **`/companies` is rebuilt.** It covers ways to partner (recruit at the career fair, speak or run an info session, host a visit or tech trek, sponsor a student project, post a job), past partners and events, and a prefilled inquiry to pm-assoc@byu.edu. The unpaid for-credit internship is no longer the lead offer.
- **Event-specific pages stay live but come out of the nav:** `/events/ask`, `/events/case-interview`, `/hackathon*`, `/submit`, `/meeting`.
- **`/roadmap` and `/game` are hidden,** and deleting them is on the backlog. The retired member-portal pages and their admin pages are also on the backlog for deletion.
- **The look stays close to today's site:** BYU Marriott navy and white plus the PMA mark, following `docs/BRAND_STYLE_GUIDE.md`. Simplify the layout without rebranding.
- **The site is agent-readable.** `public/llms.txt` and `public/llms-full.txt` are generated from the content files on every build. An MCP server comes later.

## 2026-12-11: Process

- **Justin is no longer on the project.** The `justin-*` branch workflow in `docs/context.md` is retired.
- **Agent branches use the prefix `agent/`.** Human or paired work uses descriptive feature branches.
- **Daniel Wait approves and merges all PRs for now.** Agents never merge their own PRs.
- **The orchestrator charter lives in `agents/ORCHESTRATOR.md`.** Slack integration and automation come later.
- **Email goes through Daniel's Resend key for now.** It will move to a PMA-owned Resend account. Don't build anything that hard-codes the current sender.
