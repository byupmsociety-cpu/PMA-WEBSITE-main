# Feature audit

Audited 2026-12-11 for the jobs-to-be-done redesign. The test applied to every route: does it help a student decide on PM or land a role, or help a company work with PMA? Status values are **Keep**, **Rebuild**, **Merge**, **Hide** (route stays but comes out of the nav), **Cut** and **Backlog**.

## Public pages

| Route | Status | Reason |
|---|---|---|
| `/` Home | **Rebuild** | Rebuilt around three doors (Internship, Full-time, Company) plus a short "Is PM for me?". The old page led with an empty events embed and generic trait grids, and gave no clear next step. |
| `/start` (new) | **Keep (new)** | The "Is PM for me?" page: what PMs do, pay, majors that lead to PM, and how to try it. |
| `/students` | **Merge** into `/start` | Its content (the business/tech/customer Venn diagram and majors) is the core of `/start`. The old URL redirects. |
| `/discover` | **Keep redirect** | Already redirects. Now points to `/start`. |
| `/internship` (new) | **Keep (new)** | Timeline by school year and by month. Built on Nate McCauley's 5-step APM playbook and the researched recruiting calendar. |
| `/full-time` (new) | **Keep (new)** | Covers converting an internship, the fall APM wave, the winter wave, and direct Utah and startup hires. |
| `/resources` | **Keep** as the Prep Library | Holds the playbook, Practice Interviews and search, which are deep content the path pages link into. Paid-member gating is removed. |
| `/companies` | **Rebuild** | Now shows ways to partner, past partners and events, and a prefilled inquiry. The old page was only a mailto link and led with an unpaid internship. |
| `/events` | **Keep** | The Luma calendar plus event suggestions. Events are how students meet PMs. |
| `/team` | **Keep** | Linked from the nav ("About") and the footer. Shows who runs PMA, which builds trust. |
| `/contact` | **Keep**, footer only | Still useful, but contact options now live on Companies and Team. |
| `/events/ask` | **Hide** | Live-panel Q&A (Slido). Linked by QR code during events. |
| `/events/case-interview`, `/case-competition` | **Hide** | Page for a specific event (Nov 11, 2026). |
| `/hackathon`, `/hackathon/share`, `/hackathon/faq` | **Hide** | Seasonal (winter hackathon). Promoted from Events when it's live. |
| `/submit` | **Hide** | Case work submission for events. |
| `/meeting` | **Hide** | Presentation shown during meetings. |
| `/roadmap` | **Hide → Backlog: delete** | A "Create your roadmap" tool, now replaced by the path pages. |
| `/game` | **Cut candidate → Backlog** | Flappy-style game with no connection to the mission. Kept for now. |
| `/auth` | **Keep** | Sign-in is for admins and partner discount codes only. "Member login" comes out of the main nav, and sign-in moves to the footer. |
| `/blocked` | **Keep** | Part of the admin and auth flow. |

## Membership

| Feature | Status | Reason |
|---|---|---|
| Paid membership (dues, `is_pma_member` gating, "Join PMA (Pay Dues)") | **Cut** | PMA is now free and open to the public. Dues were the only thing the gating protected. |
| Partner discount codes (PM Labs, Leland) | **Keep, behind free sign-in** | Partners gave the codes to PMA students, so they stay off the open web, but anyone can sign in for free to see them. |
| Presidency 1:1 booking (`PresidencyConnect`) | **Keep, public** | Booking links are public. Phone numbers come off public view. Talking to someone further along is the highest-leverage step. |
| Paid-member sync (`docs/paid-member-sync.md`, roster sync) | **Backlog: retire** | No dues means nothing to sync. Retire it once nothing reads it. |

## Retired member portal (already redirected to `/resources`)

`/dashboard`, `/jobs`, `/members`, `/tracker`, `/interviews`, `/resumes`, `/preferences`, `/profile`, plus the `src/components/dashboard/*` components.

**Status: Backlog, delete the dead code.** None of these are routed. Keeping them adds weight to every search and every agent's read of the codebase.

## Admin

| Route | Status | Reason |
|---|---|---|
| `/admin`, `/admin/access`, `/admin/team`, `/admin/events`, `/admin/feedback` | **Keep** | Officers still use these. |
| `/admin/resources` | **Backlog: review** | Resources content lives in code (`src/lib/resources.ts`), so this page affects nothing on the site. |
| `/admin/jobs`, `/admin/resumes`, `/admin/interviews` | **Backlog: delete** | They served the retired member portal. |

## Data and integrations

| Item | Status |
|---|---|
| Luma calendar embed (`cal-82eg3LzQnk5FD0J`) | **Keep**, the source of truth for events |
| Supabase `events` table | **Keep** for history, but Luma is the primary source |
| `public/llms.txt`, `public/llms-full.txt` (new) | **Keep**, generated on every build for agents |
| Vercel Analytics and Speed Insights | **Keep**. Add tracking on door clicks (backlog). |
