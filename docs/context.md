# BYU PMA Website Context

This document is intended to provide concise project context, setup rules, and structural overviews for AI agents working on this repository (`byupmsociety-cpu/PMA-WEBSITE-main`).

## 1. Product Overview (What We Are Building)

**Target Audience:** BYU students who are part of the Product Management Association (PMA), as well as students looking to break into Product Management and join the club.

**Core Mission:** The purpose of this website is to engage users and drive traffic so that students can:
- **Discover & Attend Events:** Stay connected with PMA activities.
- **Learn about PM:** Provide educational content on product management.
- **Access Crucial Tools:** Centralize tools needed to prepare for a PM career.
- **Recruit & Land Roles:** Offer resume-building tools and recruiting resources to help students secure great PM jobs.

## 1. Agent Setup & Git Workflow

Agents working on this repo start with `agents/ORCHESTRATOR.md` (mission, autonomy rules, roles) and read `agents/DECISIONS.md`, `agents/BACKLOG.md`, and `agents/RESEARCH.md` before planning.

1.  **Sync main:** `git fetch origin && git checkout -b <branch> origin/main`.
2.  **Branch names:** autonomous agent work uses `agent/<kebab-case-description>`; human or paired work uses a descriptive feature branch (e.g. `redesign/jobs-to-be-done`).
3.  **Pull requests:** open PRs in the PMA GitHub org (`https://github.com/byupmsociety-cpu/PMA-WEBSITE-main`). Never push to personal accounts and never merge your own PR.
4.  **Approval:** Daniel Wait (VP of Tech) reviews and merges for now.
5.  **Record it:** notable changes go in `CHANGELOG.md`; product decisions go in `agents/DECISIONS.md`.

## 2. Tech Stack Overview

-   **Frontend:** React 18, Vite, TypeScript.
-   **Routing:** React Router v6 (`react-router-dom`).
-   **Styling:** Tailwind CSS, `shadcn/ui` (accessible, customizable components), `next-themes` (Dark/Light mode support).
-   **State Management & Data Fetching:** `@tanstack/react-query` (Caching, async operations).
-   **Forms & Validation:** `react-hook-form` and `zod`.
-   **Backend & DB:** Supabase (PostgreSQL, Auth, real-time subscriptions, edge functions).

## 3. Project Structure Map

-   `src/App.tsx`: The main React Router definitions. All page routes (e.g., `/admin`, `/jobs`, `/events`) are mapped here.
-   `src/pages/`: Contains page-level components corresponding to application routes (e.g., `HomePage.tsx`, `AdminDashboardPage.tsx`).
-   `src/components/`: Reusable, generic components (Navigation, Footer) including the `shadcn/ui` catalog components.
-   `src/contexts/`: Global application context providers (e.g., `AuthProvider.tsx`, `ThemeContext.tsx`).
-   `src/lib/`: Utility functions plus hardcoded content data (resources, APM Playbook, video library) and small Supabase helpers.
-   `supabase/migrations/`: Stores all SQL database migrations for the Supabase instance.
-   `.cursor/`: Contains essential agent directives, rules, and setup templates.

## 4. Key Conventions

-   **Admin Access:** The application includes restricted areas (`/admin/*`). Access requires a user with an `admin` or `super-admin` role in the `public.profiles` table. The default super-admin is seeded via database migrations: `byupmsociety@gmail.com` | Password: `superadminPM123`.
-   **Environment Variables:** Supabase connects via `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` defined in `.env`. The URL must point at project `eekhwyjcivruiqmtdeeq`; older checkouts may still have `hiqekmodfipcyvztghnj` (the pre 2026-10-26 project), which no longer has current data. Fix `.env` if so.
-   **Supabase Project:** Since 2026-10-26 the site uses project `eekhwyjcivruiqmtdeeq` (`pma-website`). The repo is linked, so apply migrations with the Supabase CLI (`supabase db query --linked`) and record each version in `supabase_migrations.schema_migrations`. Built in auth email is capped at 2 per hour (no custom SMTP).
-   **Resources Content Lives in Code:** Resources page content is TypeScript data, not database rows. `/admin/resources` does not affect it.
    -   `src/lib/resources.ts`: resource categories, resources, and tips.
    -   `src/lib/apmPlaybook.ts`: the APM Playbook steps. Links can point to a category, a resource, or a page section (`kind: "section"`).
    -   `src/lib/videoLibrary.ts`: Practice Interviews topics, interview guides, and YouTube videos. Videos marked `fromCourse: true` are unlisted Aced course lessons and stay hidden (filtered out in `src/components/resources/PracticeInterviews.tsx`). Mark `startHere: true` to feature a video first.
-   **Feedback:** All feedback goes to `public.user_feedback`, and admins review it at `/admin/feedback`. Signed in users use `FeedbackModal`. The Resources page has an anonymous 1 to 5 rating card (`ResourcesFeedback.tsx`, `type = 'rating'`, with `rating` and `page` columns). RLS lets anyone insert ratings but only admins read them.
-   **Animations:** `AnimatedSection` becomes visible only once 10% of it is in view. Don't wrap very tall content in it, or that content never appears.
-   **Changelog:** Record notable changes in `CHANGELOG.md`.
-   **Agent-readable site:** `scripts/build-llms.mjs` generates `public/llms.txt` and `public/llms-full.txt` from the content files on every build (`npm run build:llms` to run alone).
-   **SEO & Custom Domains:** Set `VITE_SITE_URL` for sitemap generation and proper Open Graph URL indexing. Pre-build scripts automatically update `sitemap.xml` and `robots.txt` based on available application routes.
