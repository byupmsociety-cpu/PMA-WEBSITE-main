// Checks Resources search against the queries students actually typed.
// Run with: npm run check:search
import { searchResources, editDistance, stem } from "@/lib/search";
import { VIDEO_LIBRARY } from "@/lib/videoLibrary";

let failures = 0;
const check = (label: string, ok: boolean) => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
};

const titles = (query: string) => {
  const r = searchResources(query);
  return {
    r,
    all: [...r.resources, ...r.topics, ...r.videos, ...r.playbook].map((doc) => doc.title),
  };
};

const expectations: { query: string; includes: string[] }[] = [
  { query: "case interview", includes: ["Product Sense", "Product Strategy", "Interview prep"] },
  { query: "product sense", includes: ["Product Sense", "Sixth Sense"] },
  { query: "behavioral", includes: ["Leadership and Drive", "Building a Behavioral Story Bank", "Interview prep"] },
  { query: "behavorial", includes: ["Leadership and Drive", "Building a Behavioral Story Bank"] },
  { query: "networking", includes: ["Coffee Chat Guide", "Network and get referrals"] },
  { query: "mock interview videos", includes: ["Google Estimation Mock: Paint Market"] },
  { query: "metrics question", includes: ["Analytical and Execution", "How to Set a North Star Metric"] },
  { query: "estimation", includes: ["Estimation", "Google Estimation Mock: Paint Market", "Case question: Estimation"] },
  { query: "star method", includes: ["Leadership and Drive", "Interview prep"] },
  { query: "tell me about yourself", includes: ["Cracking the PM Interview", "Leadership and Drive"] },
  { query: "Cursor", includes: ["Cursor"] },
  { query: "coffee chat", includes: ["Coffee Chat Guide"] },
  { query: "resume", includes: ["Build a strong resume", "How to Write a PM Resume"] },
];

for (const { query, includes } of expectations) {
  const { r, all } = titles(query);
  const missing = includes.filter((title) => !all.includes(title));
  check(`"${query}" -> ${r.total} results${missing.length ? `, missing ${missing.join(", ")}` : ""}`, missing.length === 0);
  console.log(
    `      resources: ${r.resources.map((d) => d.title).join(" | ") || "-"}\n      guides: ${r.topics.map((d) => d.title).join(" | ") || "-"}\n      videos(${r.videos.length}): ${r.videos.slice(0, 6).map((d) => `${d.title} (${d.video.minutes}m)`).join(" | ") || "-"}\n      playbook: ${r.playbook.map((d) => d.title).join(" | ") || "-"}`,
  );
}

// Hidden course videos never surface.
const courseIds = new Set(VIDEO_LIBRARY.flatMap((t) => t.videos.filter((v) => v.fromCourse).map((v) => v.youtubeId)));
const leaked = ["mock", "introduction", "favorite product", "why google", "tell me about yourself", "metrics", "technical"].flatMap((q) =>
  searchResources(q).videos.filter((d) => courseIds.has(d.video.youtubeId)).map((d) => d.title),
);
check(`no course videos in results${leaked.length ? `: ${leaked.join(", ")}` : ""}`, leaked.length === 0);

// Short videos come first within the same relevance.
const mockVideos = searchResources("mock interview videos").videos.slice(0, 6);
check(`mock videos start short (${mockVideos.map((d) => d.video.minutes).join(", ")})`, mockVideos[0].video.minutes <= 15);

// Nonsense returns nothing (the page then shows suggestions).
check(`"zzqx" -> 0 results`, searchResources("zzqx").total === 0);
check(`"the" -> 0 results`, searchResources("the").total === 0);
check(`odd input does not crash`, ["constructor", "__proto__", "🙂", "a/b", "x".repeat(3000)].every((q) => searchResources(q).total >= 0));

// Review fixes (PR #86).
const allDocs = (query: string) => {
  const r = searchResources(query);
  return [...r.resources, ...r.topics, ...r.videos, ...r.playbook];
};

const notion = searchResources("notion");
check(
  `"notion" -> no junk (${notion.total} results)`,
  notion.total === 0 || (notion.playbook.length === 0 && notion.topics.length === 0),
);
check(`"apple" is not corrected to "apply" (${searchResources("apple").correctedQuery ?? "no correction"})`, searchResources("apple").correctedQuery === null);
check(`"final round" -> Interview Basics`, searchResources("final round").topics.some((doc) => doc.title === "Interview Basics"));
const northStar = searchResources("north star");
check(
  `"north star" -> metrics content, not behavioral (${allDocs("north star").map((d) => d.title).join(", ")})`,
  northStar.videos.some((d) => d.title === "How to Set a North Star Metric") &&
    northStar.topics.some((d) => d.title === "Analytical and Execution") &&
    !northStar.topics.some((d) => d.title === "Leadership and Drive"),
);
const sentence = searchResources("how to prepare for a google apm interview");
check(`"how to prepare for a google apm interview" -> ${sentence.total} results`, sentence.total > 0);
check(`"why product management" -> Leadership and Drive`, searchResources("why product management").topics.some((d) => d.title === "Leadership and Drive"));
const pm = searchResources("pm");
check(`"pm" -> ${pm.total} results (at most 12)`, pm.total > 0 && pm.total <= 12);
check(`"pm interview" -> ${searchResources("pm interview").total} results (at most 12)`, searchResources("pm interview").total <= 12);
const resumeTop = searchResources("resume").topHit?.title;
check(
  `"resume" top hit is the resume step or video (${resumeTop})`,
  resumeTop === "Build a strong resume" || resumeTop === "How to Write a PM Resume",
);
check(`"resume" leads with Practice Interviews or Playbook (${searchResources("resume").order.join(", ")})`, searchResources("resume").order[0] !== "resources");
const star = allDocs("star").map((d) => d.title);
check(`"star" skips Cursor and Portfolio Factory`, !star.includes("Cursor") && !star.includes("Portfolio Factory"));
check(`"star" -> Leadership and Drive`, star.includes("Leadership and Drive"));
const behavorial = searchResources("behavorial");
check(
  `"behavorial" is still corrected (${behavorial.correctedQuery})`,
  behavorial.correctedQuery === "behavioral" && behavorial.topics.some((d) => d.title === "Leadership and Drive"),
);
check(`"final" stays whole (stem = ${stem("final")})`, stem("final") === "final");
check(`"notion" stays whole (stem = ${stem("notion")})`, stem("notion") === "notion");
check(`"ab testing" -> How to A/B Test a Product`, allDocs("ab testing").some((d) => d.title === "How to A/B Test a Product"));
check(`"chatgpt" -> Build with AI resources`, searchResources("chatgpt").resources.some((d) => d.title === "Cursor"));
check(`"cold email" -> networking`, allDocs("cold email").some((d) => d.title === "Network and get referrals"));
check(`"when to apply" -> Applications and deadlines`, allDocs("when to apply").some((d) => d.title === "Applications and deadlines"));
check(`"stakeholder" -> Leadership and Drive`, searchResources("stakeholder").topics.some((d) => d.title === "Leadership and Drive"));
check(`"breaking into pm" -> Breaking Into PM topic`, searchResources("breaking into pm").topics.some((d) => d.title === "Breaking Into PM"));
for (const q of ["case interview", "metrics", "execution", "root cause"]) {
  const titles = searchResources(q).resources.map((d) => d.title);
  check(`"${q}" -> case books (${titles.join(", ")})`, titles.includes("Cracking the PM Interview") && titles.includes("Decode and Conquer"));
}
const shortVideos = searchResources("short videos").videos.map((d) => d.video.minutes);
check(`"short videos" sorts by length (${shortVideos.join(", ")})`, shortVideos.every((m, i) => i === 0 || shortVideos[i - 1] <= m));
const leakedAll = ["pm", "interview", "short videos", "why pm", "first round", "mock interview", "case", "google"].flatMap((q) =>
  searchResources(q).videos.filter((d) => courseIds.has(d.video.youtubeId)).map((d) => d.title),
);
check(`no course videos in new query types${leakedAll.length ? `: ${leakedAll.join(", ")}` : ""}`, leakedAll.length === 0);

// Helpers
check(`editDistance(behavorial, behavioral) = 2`, editDistance("behavorial", "behavioral") === 2);
check(`stem(metrics) = stem(metric)`, stem("metrics") === stem("metric"));
check(`stem(estimation) = stem(estimate)`, stem("estimation") === stem("estimate"));

if (failures > 0) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log("\nAll search checks passed");
