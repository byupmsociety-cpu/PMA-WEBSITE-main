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

// Helpers
check(`editDistance(behavorial, behavioral) = 2`, editDistance("behavorial", "behavioral") === 2);
check(`stem(metrics) = stem(metric)`, stem("metrics") === stem("metric"));
check(`stem(estimation) = stem(estimate)`, stem("estimation") === stem("estimate"));

if (failures > 0) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log("\nAll search checks passed");
