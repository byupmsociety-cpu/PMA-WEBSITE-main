# Backlog

Highest priority first. The orchestrator takes the top unblocked item. Move finished items into `DECISIONS.md` or `CHANGELOG.md`, and add new items with a one-line reason.

## Now

1. **Ship the jobs-to-be-done redesign** (branch `redesign/jobs-to-be-done`). It covers the homepage doors, `/start`, `/internship`, `/full-time`, the `/companies` rebuild, removing paid gating, and llms.txt.
2. **Track door clicks and path-page reach** with Vercel Analytics custom events, so the north-star signals have data behind them.
3. **Store company inquiries in Supabase and notify Slack.** Add a `company_inquiries` table (additive migration) with an RLS insert-only policy for anon users and admin read access. Show it in an admin view and post new rows to Slack. This replaces the prefilled mailto.

## Next

4. **Delete the dead member-portal code.** That means the unrouted pages (Dashboard, Jobs, Members, ApplicationTracker, MockInterviews, Resumes, JobPreferences, Profile), `src/components/dashboard/*`, and the admin pages Jobs, Resumes and Interviews. Retire the paid-member roster sync too. This is a code-only change; drop the tables later, with approval.
5. **Build an MCP server for PMA content.** Expose the paths, playbook, resources and events as tools so the Slack agent and other agents can query them. It could be a Supabase edge function or a small Vercel function that reads the same `src/lib` data.
6. **Add an alumni "happy to chat" directory.** Opt-in alumni would list company, role, grad year and a booking or LinkedIn link. This makes referrals reachable, which is the strongest lever in the research. It needs a table, an opt-in form and admin moderation.
7. **Add recruiting-calendar alerts.** Students sign up and get an email when a tracked program opens. Send through Resend, but wait for the PMA-owned Resend account; Daniel's personal key is in use today.
8. **Build the Slack bot, phase 1 (presidency).** It takes tasks in a channel, replies with proposals and PR links, and posts a Monday digest. See `ORCHESTRATOR.md`.

## Later

9. **Add a member project gallery.** Hackathon and showcase projects as short case studies. Students get proof of work and companies get something to browse.
10. **Collect placement stats.** Gather "where members landed" each spring with an intake form, then show real numbers and named stories in place of logo-only proof.
11. **Refresh the recruiting calendar dates every June,** before windows open. Set a recurring reminder.
12. **Delete `/game` and `/roadmap`,** pending one check that nobody links to them.
13. **Review `/admin/resources`.** Resources live in code, so either wire this page to the code data or remove it.
14. **Build the Slack bot, phase 2 (students).** It answers questions from site content only and cites the page each answer came from.
