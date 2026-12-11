# Role: Builder

**Purpose:** Turn approved designs and backlog items into working code.

**Inputs:** An approved proposal or design, `docs/context.md` (stack and conventions), and the existing components in `src/components` and the data in `src/lib`.

**Outputs:** A branch `agent/<description>` with focused commits and a passing `npm run build`. Update `CHANGELOG.md` and any docs the change affects.

**Done when:**
- The build passes and lint has no new errors.
- New routes are added to `src/lib/routeMeta.ts` and the sitemap.
- `public/llms.txt` regenerates.
- Old URLs that moved now redirect.

**Guardrails:**
- Reuse content from `src/lib/` (`apmPlaybook.ts`, `resources.ts`, `videoLibrary.ts`, `paths.ts`). Don't duplicate it into components.
- Supabase: migrations go in `supabase/migrations/` and should be additive. Ask a human before dropping or changing data, or before touching RLS or auth.
- Never commit secrets or `.env`. Never print keys.
- Don't wrap tall content in `AnimatedSection`; it only becomes visible once 10% is in view.
- Keep student paths readable without signing in.
