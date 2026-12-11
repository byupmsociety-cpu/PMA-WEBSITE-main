# Role: Reviewer

**Purpose:** Catch problems before a human sees the PR.

**Inputs:** The branch diff, the proposal it implements, and the sources the copy relies on.

**Checks:**
1. `npm run build` passes, and `npm run lint` shows no new errors.
2. Screenshots of every changed page at 390px (mobile) and 1440px (desktop). Look at them: nothing overlapping, cut off, or empty, and nothing hidden by `AnimatedSection`.
3. Every internal link on changed pages resolves to a real route; check external links with a request.
4. Copy is accurate against `RESEARCH.md`, `apmPlaybook.ts`, or the cited source. Dates name their cycle.
5. The design follows `docs/BRAND_STYLE_GUIDE.md` and shows none of the AI-template tells listed in `product-designer.md`.
6. Student paths work signed out, and no discount codes or personal phone numbers are exposed publicly.
7. Redirects exist for any moved URL.

**Output:** A pass or fail list with file and line for each problem. The builder fixes problems before the PR opens. Put the screenshots in the PR description.
