// Generates public/llms.txt and public/llms-full.txt so AI agents (including the
// PMA Slack agent) can read the site without rendering React.
// Data comes straight from the TypeScript content files, bundled with esbuild.
// Run: npm run build:llms (also runs automatically before `npm run build`).
import { build } from "esbuild";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = (process.env.VITE_SITE_URL || "https://product.byu.edu").replace(/\/$/, "");
const cacheDir = join(root, "node_modules/.cache/build-llms");
mkdirSync(cacheDir, { recursive: true });

async function load(rel) {
  const entry = join(root, rel);
  if (!existsSync(entry)) return null;
  const outfile = join(cacheDir, rel.replace(/[\/.]/g, "_") + ".mjs");
  await build({
    entryPoints: [entry],
    bundle: true,
    platform: "node",
    format: "esm",
    outfile,
    logLevel: "warning",
    tsconfig: join(root, "tsconfig.app.json"),
  });
  return import(pathToFileURL(outfile).href + `?t=${Date.now()}`);
}

const PAGES = [
  ["/", "Home", "Start here. Pick a path: internship, full-time job, or company partner."],
  ["/start", "Is PM for me?", "What product managers do, pay, majors that lead to PM, and how to try it."],
  ["/internship", "Internship path", "Month-by-month and year-by-year plan for landing a PM internship."],
  ["/full-time", "Full-time path", "Plan for landing an APM or new-grad PM job, including converting an internship."],
  ["/resources", "Prep Library", "The 5-step APM playbook, practice interviews, and curated prep resources."],
  ["/events", "Events", "Upcoming BYU PMA events (synced from Luma)."],
  ["/companies", "For companies", "Ways to partner: recruit, speak, sponsor a project, host a visit, post a job."],
  ["/team", "Team", "The BYU PMA presidency."],
];

const text = (v) => (v == null ? "" : String(v)).trim();
const bullets = (items) => items.map((i) => `- ${typeof i === "string" ? i : JSON.stringify(i)}`).join("\n");

const llms = `# BYU Product Management Association (PMA)

> BYU PMA is a free, public student association at the BYU Marriott School of Business. It helps students figure out whether product management is right for them, then land PM internships and full-time jobs. It also connects companies with BYU's product talent.

Full plain-text content for agents: ${SITE}/llms-full.txt

## Pages

${PAGES.map(([p, t, d]) => `- [${t}](${SITE}${p === "/" ? "" : p}): ${d}`).join("\n")}

## Contact

- Email: pm-assoc@byu.edu
- Events calendar: https://luma.com/byu-pma
`;

const out = [`# BYU PMA: full site content`, ``, `Source: ${SITE}. Generated ${new Date().toISOString().slice(0, 10)} from the site's content files.`, ``];

const paths = await load("src/lib/paths.ts").catch((e) => (console.warn("paths.ts skipped:", e.message), null));
if (paths) {
  out.push(`## Career paths`, ``);
  const link = (t) => (t.to ? ` (${t.linkLabel}: ${SITE}${t.to})` : t.href ? ` (${t.linkLabel}: ${t.href})` : "");
  for (const path of [paths.INTERNSHIP_PATH, paths.FULL_TIME_PATH].filter(Boolean)) {
    out.push(`### ${path.headline} (${SITE}/${path.id})`, "", path.summary, "", `Who it's for: ${path.whoFor}`, "");
    if (path.id === "internship") {
      for (const y of paths.SCHOOL_YEARS || []) out.push(`- **${y.label}:** ${y.advice}`);
      out.push("");
    }
    path.phases.forEach((ph, i) => {
      out.push(`#### Step ${i + 1}, ${ph.when}: ${ph.title}`, "", ph.why, "", bullets(ph.tasks.map((t) => t.text + link(t))), "");
    });
  }
  if (paths.KEY_PROGRAMS?.length) {
    out.push(`### Application windows from the last cycle (verify on company sites)`, "");
    out.push(bullets(paths.KEY_PROGRAMS.map((k) => `${k.company}, ${k.program}: ${k.lastWindow}${k.note ? ` (${k.note})` : ""}`)), "");
  }
}

const pb = await load("src/lib/apmPlaybook.ts");
if (pb) {
  out.push(`## APM Playbook (from Nathan McCauley's "Breaking into Big Tech PM Roles")`, ``);
  out.push(bullets((pb.REALITY_STATS || []).map((s) => `${s.value}: ${s.label}`)), "");
  for (const step of pb.PLAYBOOK_STEPS || []) {
    out.push(`### Step ${step.number}: ${step.title}`, "", text(step.lede), "");
    for (const list of step.lists || []) out.push(`**${list.heading}**`, bullets(list.items), "");
    if (step.callout) out.push(`> ${step.callout}`, "");
  }
  if (pb.TWO_TOUCH) {
    out.push(`### Networking: the two-touch method`, "");
    for (const t of pb.TWO_TOUCH) out.push(`**${t.label} (${t.timing})**`, bullets(t.items), "");
  }
  if (pb.NETWORK_TIERS) out.push(`### Who to network with`, bullets(pb.NETWORK_TIERS.map((t) => `${t.tier}: ${t.who}`)), "");
  if (pb.RECRUITING_CALENDAR) out.push(`### Recruiting calendar`, bullets(pb.RECRUITING_CALENDAR.map((m) => `${m.month}: ${m.season}`)), "");
  if (pb.BEHAVIORAL_THEMES) out.push(`### Behavioral interview themes`, bullets(pb.BEHAVIORAL_THEMES.map((t) => `${t.title}: ${t.detail}`)), "");
  if (pb.CASE_TYPES) {
    out.push(`### Case interview types`, "");
    for (const c of pb.CASE_TYPES) out.push(`**${c.title}**: e.g. ${c.examples.join(" / ")}. Framework: ${c.framework.join(" → ")}`, "");
  }
  if (pb.KEY_TAKEAWAYS) out.push(`### Key takeaways`, bullets(pb.KEY_TAKEAWAYS.map((t) => `${t.title}: ${t.detail}`)), "");
}

const res = await load("src/lib/resources.ts");
if (res) {
  out.push(`## Prep Library resources`, ``);
  for (const cat of res.RESOURCE_CATEGORIES || []) {
    out.push(`### ${cat.title}`, "", text(cat.description), "");
    for (const r of cat.resources || []) {
      // Partner perks carry discount codes in the UI; only list the resource itself.
      out.push(`- [${r.title}](${r.url}): ${text(r.description)}${r.isPaid ? " (partner discount available after free sign-in)" : ""}`);
      for (const tip of r.tips || []) out.push(`  - ${tip}`);
    }
    out.push("");
  }
}

writeFileSync(join(root, "public/llms.txt"), llms);
writeFileSync(join(root, "public/llms-full.txt"), out.join("\n"));
console.log(`llms.txt and llms-full.txt written (${out.length} lines)`);
