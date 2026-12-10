// Resources search: one index over the resource links, the public Practice Interviews
// videos and topics, and the APM Playbook. Pure functions, no React, so it can be
// checked from node (scripts/check-search.ts).
//
// Approach adapted from case competition PR #8 by Parker Morris (whole-library index,
// student-word synonyms, every term must match, typo tolerance), with ideas from
// PR #6 by Team Dawson (suggest Practice Interviews instead of a dead end).

import {
  BEHAVIORAL_THEMES,
  CASE_TYPES,
  NETWORK_TIERS,
  PLAYBOOK_STEPS,
  RESUME_REFRAME,
  STPAR,
  TWO_TOUCH,
} from "@/lib/apmPlaybook";
import { RESOURCE_CATEGORIES } from "@/lib/resources";
import { PUBLIC_VIDEO_TOPICS, type LibraryVideo } from "@/lib/videoLibrary";

// ---------------------------------------------------------------------------
// Text helpers

export const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const tokenize = (text: string) => normalize(text).split(" ").filter(Boolean);

// Light suffix stripping so "metrics"/"metric", "networking"/"network" and
// "estimation"/"estimate" meet. Applied the same way to queries and content.
// Each suffix only comes off when enough of the word is left, so "notion",
// "station", "final" and "mission" stay whole instead of turning into "not",
// "stat", "fin" and "miss".
const SUFFIXES: [suffix: string, replacement: string, minLength: number][] = [
  ["ations", "at", 6],
  ["ation", "at", 6],
  ["ings", "", 4],
  ["ing", "", 4],
  ["ions", "", 5],
  ["ion", "", 5],
  ["ies", "y", 4],
  ["ed", "", 4],
  ["es", "", 4],
  ["al", "", 5],
  ["s", "", 3],
  ["e", "", 4],
];

export const stem = (word: string) => {
  if (word.length <= 3 || word.endsWith("ss")) return word;
  for (const [suffix, replacement, minLength] of SUFFIXES) {
    if (!word.endsWith(suffix)) continue;
    if (suffix === "s" && /(us|is)$/.test(word)) continue;
    const base = word.slice(0, -suffix.length) + replacement;
    if (base.length >= minLength) return base;
  }
  return word;
};

// Optimal string alignment distance (Levenshtein plus adjacent swaps).
export const editDistance = (a: string, b: string) => {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d: number[][] = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
};

// ---------------------------------------------------------------------------
// Vocabulary students use, mapped to the words the library uses.
// Multi-word keys are phrases: "north star" is matched as a phrase before its
// words are looked at one by one, so it never means the behavioral STAR method.

const SYNONYMS: Record<string, string[]> = {
  // Case rounds
  case: ["product sense", "product strategy", "product design", "case question"],
  "case study": ["case"],
  "case interview": ["case", "product sense", "product strategy", "product design", "case question"],
  "product sense": ["product design", "favorite product"],
  "product design": ["product sense"],
  design: ["product sense", "product design"],
  strategy: ["product strategy"],
  metrics: ["analytical", "execution", "north star", "measure"],
  kpi: ["metrics", "north star"],
  analytical: ["metrics", "execution"],
  execution: ["metrics", "analytical"],
  "north star": ["north star metric", "metrics", "execution", "analytical"],
  "root cause": ["execution", "analytical", "decline", "drop"],
  "ab test": ["a/b test", "experiment"],
  "a/b test": ["ab test", "experiment"],
  "split test": ["a/b test"],
  estimation: ["estimate", "market sizing", "guesstimate"],
  estimate: ["estimation"],
  guesstimate: ["estimation", "estimate"],
  "market sizing": ["estimation", "estimate"],
  sizing: ["estimation"],
  technical: ["system design"],
  "system design": ["technical"],
  prd: ["product spec", "product requirements"],
  spec: ["product spec", "product requirements"],

  // Behavioral
  behavioral: ["leadership", "stpar", "star method", "tell me about yourself", "story bank"],
  behavior: ["behavioral"],
  behaviour: ["behavioral"],
  behavioural: ["behavioral"],
  leadership: ["behavioral"],
  star: ["stpar", "behavioral", "star method"],
  "star method": ["stpar", "behavioral", "story bank", "situation task action result"],
  stpar: ["star method", "behavioral"],
  "tell me about yourself": ["introductions", "behavioral", "story bank", "why pm"],
  tmay: ["tell me about yourself", "introductions", "behavioral"],
  introduction: ["tell me about yourself", "behavioral"],
  stakeholder: ["behavioral", "leadership and drive", "cross functional", "conflict"],
  conflict: ["behavioral", "leadership and drive"],
  weakness: ["behavioral", "leadership and drive", "failure"],
  failure: ["behavioral", "leadership and drive"],
  teamwork: ["behavioral", "leadership and drive", "cross functional"],
  "why pm": ["leadership and drive", "breaking into pm"],
  "why product management": ["why pm", "leadership and drive", "breaking into pm"],
  "why product manager": ["why pm", "leadership and drive", "breaking into pm"],

  // Interview process
  mock: ["practice interview", "mock interview"],
  "mock interview": ["mock", "practice interview"],
  "practice interview": ["mock"],
  "first round": ["interview basics", "interview process"],
  "phone screen": ["interview basics", "interview process"],
  "final round": ["interview basics", "interview process"],
  onsite: ["interview basics", "interview process"],
  "on site": ["interview basics", "interview process"],
  process: ["interview basics", "interview process"],
  short: ["interview basics"],
  quick: ["interview basics"],

  // Recruiting
  networking: ["network", "coffee chat", "community", "referral"],
  network: ["networking", "coffee chat"],
  "coffee chat": ["networking", "network"],
  community: ["networking"],
  referral: ["networking", "coffee chat"],
  "cold email": ["networking", "network", "coffee chat", "reach out", "referral"],
  "cold message": ["networking", "network", "coffee chat", "reach out", "referral"],
  "linkedin message": ["networking", "network", "coffee chat", "reach out on linkedin", "referral"],
  outreach: ["networking", "network", "coffee chat", "reach out", "referral"],
  "reach out": ["networking", "coffee chat"],
  resume: ["cv"],
  cv: ["resume"],
  internship: ["intern", "apm"],
  job: ["postings", "apm list", "applications"],
  deadline: ["applications", "recruiting calendar", "apm list"],
  timeline: ["applications", "recruiting calendar", "deadline", "peak season"],
  "when to apply": ["applications", "recruiting calendar", "deadline", "peak season"],
  "recruiting season": ["applications", "recruiting calendar", "deadline", "peak season"],
  "recruiting calendar": ["applications", "deadline", "peak season"],

  // AI tools
  ai: ["build with ai", "cursor", "lovable", "claude code"],
  chatgpt: ["ai", "build with ai"],
  gpt: ["ai", "build with ai"],
  openai: ["ai", "build with ai"],
  copilot: ["ai", "build with ai", "cursor"],
  gemini: ["ai", "build with ai"],
  replit: ["ai", "build with ai", "lovable"],
  claude: ["claude code", "ai", "build with ai"],
  "vibe code": ["ai", "build with ai", "lovable", "cursor"],
  "vibe coding": ["ai", "build with ai", "lovable", "cursor"],
};

// Words that ask for "short" content: they match through their synonyms only and
// sort videos by length.
const SHORT_WORDS = new Set(["short", "quick", "brief"]);

// Words that say "interview prep" without saying which kind. They only boost results
// when the query has other words, so "case interview" means "case". A query made only
// of these ("pm", "pm interview") gets a short curated starter set instead.
const GENERIC = new Set([
  "pm",
  "product",
  "manager",
  "management",
  "manage",
  "interview",
  "question",
  "video",
  "prep",
  "prepare",
  "preparation",
  "ready",
  "practice",
  "help",
  "resource",
  "guide",
  "tip",
  "tips",
  "advice",
  "learn",
  "example",
  "career",
]);

const STOP_WORDS = new Set([
  "a", "an", "the", "for", "to", "of", "and", "in", "on", "how", "i", "me", "my", "with", "is", "do", "what",
  "about", "your", "you", "can", "should", "where", "find", "get", "are", "be", "at", "by", "it", "this", "that",
  "or", "from", "as", "some", "any", "best", "good", "need", "why", "when", "which", "who", "into", "does", "will",
  "would", "am", "we", "us", "our", "they", "their", "have", "has", "was", "were", "want", "like", "vs", "there",
]);

// Company and tool names: never "correct" these to a different real word
// ("apple" is not a typo for "apply"). If the library doesn't mention them,
// the search honestly shows no results.
const DO_NOT_CORRECT = new Set([
  "apple", "uber", "lyft", "stripe", "notion", "figma", "google", "meta", "amazon", "netflix", "airbnb", "spotify",
  "linkedin", "chatgpt", "openai", "microsoft", "tiktok", "instagram", "youtube", "twitter", "snapchat", "slack",
  "jira", "asana", "canva", "adobe", "tesla", "nvidia", "salesforce", "shopify", "doordash", "pinterest",
  "reddit", "discord", "zoom", "dropbox", "gemini", "copilot", "replit", "claude", "cursor", "lovable", "qualtrics",
  "domo", "nike", "disney", "oracle", "intel", "ibm", "deloitte", "mckinsey", "byu", "utah", "excel", "python",
  "tableau", "github", "vercel", "supabase", "duolingo", "zillow", "grammarly", "whatsapp", "headspace",
]);

const stemPhrase = (text: string) => tokenize(text).map(stem);

const SYNONYMS_BY_STEM = new Map<string, string[]>();
for (const [key, values] of Object.entries(SYNONYMS)) {
  // Keys that stem alike ("behavioral", "behavior") pool their synonyms.
  const stemmed = stemPhrase(key).join(" ");
  SYNONYMS_BY_STEM.set(stemmed, [...new Set([...(SYNONYMS_BY_STEM.get(stemmed) ?? []), ...values])]);
}
const PHRASE_KEYS = [...SYNONYMS_BY_STEM.keys()]
  .filter((key) => key.includes(" "))
  .map((key) => key.split(" "))
  .sort((a, b) => b.length - a.length);
const GENERIC_STEMS = new Set([...GENERIC].map(stem));
const SHORT_STEMS = new Set([...SHORT_WORDS].map(stem));

// A lone word that means something else right after a given word:
// "star" on its own is the behavioral STAR method, not "north star".
const NOT_AFTER: Record<string, string> = { star: "north" };

// Resource-level keywords for what a resource covers but doesn't say in its card.
const RESOURCE_KEYWORDS: Record<string, string> = {
  "Cracking the PM Interview":
    "case interview case questions product design product sense metrics execution estimation root cause behavioral book",
  "Decode and Conquer": "case interview case questions product design product sense circles metrics execution root cause book",
};

// ---------------------------------------------------------------------------
// Index

interface Field {
  tokens: string[];
  stems: string[];
  weight: number;
}

interface BaseDoc {
  id: string;
  title: string;
}

export type SearchDoc =
  | (BaseDoc & { kind: "resource"; categorySlug: string })
  | (BaseDoc & { kind: "video"; video: LibraryVideo; topicSlug: string; topicTitle: string })
  | (BaseDoc & { kind: "topic"; topicSlug: string; description: string; videoCount: number; hasGuide: boolean })
  | (BaseDoc & { kind: "playbook"; stepId: string; caseTypeId?: string; summary: string });

interface IndexedDoc {
  doc: SearchDoc;
  fields: Field[];
}

const field = (text: string | string[], weight: number): Field => {
  const tokens = tokenize(Array.isArray(text) ? text.join(" . ") : text);
  return { tokens, stems: tokens.map(stem), weight };
};

// Titles count far more than body text, so a word in passing (a tip that says
// "resume") never outranks a resource or step about that thing.
const TITLE = 4;

const buildIndex = (): IndexedDoc[] => {
  const docs: IndexedDoc[] = [];

  for (const category of RESOURCE_CATEGORIES) {
    for (const resource of category.resources) {
      const fields = [
        field(resource.title, TITLE),
        field(category.title, 1.5),
        field(resource.description, 1.5),
        field(resource.tips, 0.5),
        field(category.description, 0.8),
      ];
      const keywords = RESOURCE_KEYWORDS[resource.title];
      if (keywords) fields.push(field(keywords, 0.9));
      docs.push({
        doc: { kind: "resource", id: `resource:${resource.title}`, title: resource.title, categorySlug: category.slug },
        fields,
      });
    }
  }

  for (const topic of PUBLIC_VIDEO_TOPICS) {
    const guide = topic.guide;
    docs.push({
      doc: {
        kind: "topic",
        id: `topic:${topic.slug}`,
        title: topic.title,
        topicSlug: topic.slug,
        description: topic.description,
        videoCount: topic.videos.length,
        hasGuide: !!guide,
      },
      fields: [
        field(topic.title, TITLE),
        field(topic.description, 1.5),
        guide
          ? field([guide.tests, guide.where, ...guide.approach, ...guide.works, ...guide.hurts], 0.8)
          : field(topic.videos.map((video) => video.title), 0.6),
        field("Practice Interviews interview videos", 0.6),
      ],
    });
    for (const video of topic.videos) {
      docs.push({
        doc: {
          kind: "video",
          id: `video:${video.youtubeId}`,
          title: video.title,
          video,
          topicSlug: topic.slug,
          topicTitle: topic.title,
        },
        fields: [
          field(video.title, TITLE),
          field(topic.title, 2),
          field(topic.description, 1.2),
          field("Practice Interviews video", 0.6),
        ],
      });
    }
  }

  const stepExtras: Record<string, string[]> = {
    resume: [RESUME_REFRAME.before, RESUME_REFRAME.after],
    networking: [
      ...NETWORK_TIERS.map((tier) => tier.who),
      "two touch strategy",
      ...TWO_TOUCH.flatMap((touch) => [touch.label, touch.timing, ...touch.items]),
    ],
    applications: ["recruiting calendar", "peak season August to October"],
    interviews: [
      "Behavioral framework STPAR star method",
      ...STPAR.map((part) => part.word),
      "Six behavioral themes to prepare",
      ...BEHAVIORAL_THEMES.flatMap((theme) => [theme.title, theme.detail]),
      "Five case question types",
      ...CASE_TYPES.map((type) => type.title),
    ],
  };

  // What students call each step, so "case interview" finds Interview prep above the
  // individual case question cards.
  const STEP_KEYWORDS: Record<string, string> = {
    interviews: "case interview . behavioral interview . interview rounds",
    networking: "networking",
  };

  for (const step of PLAYBOOK_STEPS) {
    docs.push({
      doc: { kind: "playbook", id: `playbook:${step.id}`, title: step.title, stepId: step.id, summary: step.lede },
      fields: [
        field([step.title, step.shortTitle], TITLE),
        field(step.lede, 1.5),
        field([step.callout, ...step.lists.flatMap((list) => [list.heading, ...list.items]), ...(stepExtras[step.id] ?? [])], 1),
        field([...step.links.map((link) => link.label), "APM Playbook"], 0.6),
        field(STEP_KEYWORDS[step.id] ?? "", 2.5),
      ],
    });
  }

  for (const type of CASE_TYPES) {
    docs.push({
      doc: {
        kind: "playbook",
        id: `playbook:case:${type.id}`,
        title: `Case question: ${type.title}`,
        stepId: "interviews",
        caseTypeId: type.id,
        summary: `${type.examples[0]} Framework: ${type.framework.join(", ")}.`,
      },
      fields: [
        field(type.title, TITLE),
        field("case question types", 2),
        field(type.examples, 1.5),
        field([...type.framework, "Interview prep APM Playbook"], 1),
      ],
    });
  }

  return docs;
};

const INDEX = buildIndex();

const TOKEN_COUNTS = new Map<string, number>();
for (const entry of INDEX) {
  for (const f of entry.fields) for (const token of f.tokens) TOKEN_COUNTS.set(token, (TOKEN_COUNTS.get(token) ?? 0) + 1);
}
const VOCABULARY = [...TOKEN_COUNTS.keys()];
const VOCABULARY_SET = new Set(VOCABULARY);
const VOCABULARY_STEMS = new Set(VOCABULARY.map(stem));

// Prefix matching only helps a word that is still being typed: the last word,
// at least 4 letters, and not already a whole word the library uses ("star" is
// a word, so it never matches "start").
const MIN_PREFIX = 4;
const isWholeWord = (word: string) => VOCABULARY_SET.has(word) || VOCABULARY_STEMS.has(stem(word));
const prefixOf = (word: string) => word.length >= MIN_PREFIX && VOCABULARY.some((token) => token.startsWith(word));

// Closest real words for a likely typo: one letter off in short words (5 to 7
// letters), two in long ones (8 or more).
const typoCorrections = (word: string, isLast: boolean) => {
  if (word.length < 5 || /\d/.test(word) || DO_NOT_CORRECT.has(word) || isWholeWord(word)) return [];
  if (isLast && prefixOf(word)) return [];
  const allowed = word.length >= 8 ? 2 : 1;
  let best = allowed + 1;
  let matches: string[] = [];
  for (const token of VOCABULARY) {
    if (token.length < 5 || Math.abs(token.length - word.length) > allowed) continue;
    const distance = editDistance(word, token);
    if (distance < best) {
      best = distance;
      matches = [token];
    } else if (distance === best) {
      matches.push(token);
    }
  }
  if (best > allowed) return [];
  // Most common first, so the "Showing results for" line names the likely word.
  return matches.sort((a, b) => (TOKEN_COUNTS.get(b) ?? 0) - (TOKEN_COUNTS.get(a) ?? 0));
};

// ---------------------------------------------------------------------------
// Query parsing

interface Alternative {
  stems: string[];
  weight: number;
  prefix?: string;
  notAfter?: string;
}

interface Concept {
  alternatives: Alternative[];
  optional: boolean;
  phrase: boolean;
  short: boolean;
  word: string;
  correction?: string;
}

const MAX_QUERY_WORDS = 10;

const alternative = (text: string, weight: number): Alternative => ({ stems: stemPhrase(text), weight });

const synonymAlternatives = (stems: string[]) =>
  (SYNONYMS_BY_STEM.get(stems.join(" ")) ?? []).map((synonym) => alternative(synonym, 0.7));

export const parseQuery = (query: string): Concept[] => {
  const words = tokenize(query).slice(0, MAX_QUERY_WORDS);
  const stems = words.map(stem);
  const concepts: Concept[] = [];

  let i = 0;
  while (i < words.length) {
    const phrase = PHRASE_KEYS.find((key) => key.every((part, offset) => stems[i + offset] === part));
    if (phrase) {
      concepts.push({
        alternatives: [{ stems: phrase, weight: 1 }, ...synonymAlternatives(phrase)],
        optional: false,
        phrase: true,
        short: false,
        word: words.slice(i, i + phrase.length).join(" "),
      });
      i += phrase.length;
      continue;
    }

    const word = words[i];
    const isLast = i === words.length - 1;
    i += 1;
    if (STOP_WORDS.has(word)) continue;

    const wordStem = stem(word);
    const short = SHORT_STEMS.has(wordStem);
    const alternatives: Alternative[] = short ? [] : [{ stems: [wordStem], weight: 1, notAfter: NOT_AFTER[word] }];
    if (isLast && !short && !isWholeWord(word) && word.length >= MIN_PREFIX) alternatives[0].prefix = word;
    alternatives.push(...synonymAlternatives([wordStem]));

    const corrections = typoCorrections(word, isLast);
    for (const correction of corrections) {
      alternatives.push({ stems: [stem(correction)], weight: 0.8 }, ...synonymAlternatives([stem(correction)]));
    }
    const generic = GENERIC_STEMS.has(wordStem) || corrections.some((c) => GENERIC_STEMS.has(stem(c)));
    concepts.push({ alternatives, optional: generic, phrase: false, short, word, correction: corrections[0] });
  }

  return concepts;
};

// ---------------------------------------------------------------------------
// Matching

const alternativeScore = (alt: Alternative, f: Field) => {
  if (alt.stems.length === 1) {
    const target = alt.stems[0];
    let best = 0;
    for (let t = 0; t < f.stems.length && best < 1; t++) {
      if (alt.notAfter && f.tokens[t - 1] === alt.notAfter) continue;
      if (f.stems[t] === target) best = 1;
      else if (alt.prefix && f.tokens[t].startsWith(alt.prefix)) best = Math.max(best, 0.75);
    }
    return best;
  }
  // Phrases match only as consecutive words, and score a little above a single word.
  for (let t = 0; t + alt.stems.length <= f.stems.length; t++) {
    if (alt.stems.every((part, offset) => f.stems[t + offset] === part)) return 1.2;
  }
  return 0;
};

const conceptScore = (concept: Concept, fields: Field[]) => {
  let best = 0;
  for (const alt of concept.alternatives) {
    for (const f of fields) best = Math.max(best, alternativeScore(alt, f) * f.weight * alt.weight);
  }
  return best;
};

export interface SearchHit {
  doc: SearchDoc;
  score: number;
}

export type SearchMode = "none" | "strict" | "partial" | "starter";

interface SearchRun {
  hits: SearchHit[];
  mode: SearchMode;
  concepts: Concept[];
}

// A query made only of generic words ("pm", "pm interview") gets this short starter set.
const STARTER = {
  resources: ["Cracking the PM Interview", "Aced (formerly Exponent)"],
  topics: ["basics", "breaking-in"],
  videosPerTopic: 3,
  playbook: ["playbook:interviews"],
};

const starterHits = (): SearchHit[] => {
  const hits: SearchHit[] = [];
  const add = (doc: SearchDoc, score: number) => hits.push({ doc, score });
  STARTER.resources.forEach((title, idx) => {
    const entry = INDEX.find((e) => e.doc.kind === "resource" && e.doc.title === title);
    if (entry) add(entry.doc, 3 - idx * 0.1);
  });
  STARTER.topics.forEach((slug, idx) => {
    const topic = INDEX.find((e) => e.doc.kind === "topic" && e.doc.topicSlug === slug);
    if (topic) add(topic.doc, 5 - idx * 0.1);
    INDEX.filter((e) => e.doc.kind === "video" && e.doc.topicSlug === slug)
      .map((e) => e.doc as Extract<SearchDoc, { kind: "video" }>)
      .sort((a, b) => a.video.minutes - b.video.minutes)
      .slice(0, STARTER.videosPerTopic)
      .forEach((doc) => add(doc, 4 - idx * 0.1));
  });
  STARTER.playbook.forEach((id) => {
    const entry = INDEX.find((e) => e.doc.id === id);
    if (entry) add(entry.doc, 2);
  });
  return hits.sort((a, b) => b.score - a.score);
};

const scoreIndex = (concepts: Concept[], query: string, minRequired: number) => {
  const required = concepts.filter((concept) => !concept.optional);
  const fullPhrase = normalize(query);
  const hits: SearchHit[] = [];
  for (const entry of INDEX) {
    let score = 0;
    let matched = 0;
    for (const concept of concepts) {
      const s = conceptScore(concept, entry.fields);
      if (concept.optional) {
        score += s * 0.3;
      } else if (s > 0) {
        matched += 1;
        score += s;
      }
    }
    if (matched < minRequired) continue;
    // In the looser fallback, documents that match more of the words rank higher.
    score *= matched / required.length;
    if (fullPhrase.includes(" ") && normalize(entry.doc.title).includes(fullPhrase)) score += 3;
    hits.push({ doc: entry.doc, score });
  }
  return hits.sort((a, b) => b.score - a.score);
};

// Fewer full matches than this and a multi-word search also shows close matches.
const MIN_STRICT_RESULTS = 3;

const runSearch = (query: string): SearchRun => {
  const concepts = parseQuery(query);
  const required = concepts.filter((concept) => !concept.optional);
  if (concepts.length === 0) return { hits: [], mode: "none", concepts };
  if (required.length === 0) return { hits: starterHits(), mode: "starter", concepts };

  // Every topic word has to match somewhere.
  const strict = scoreIndex(concepts, query, required.length);
  if (strict.length >= MIN_STRICT_RESULTS || required.length < 2) return { hits: strict, mode: "strict", concepts };

  // Natural sentences ("how to prepare for a google apm interview") rarely match every
  // word, so fall back to about 60% of the topic words. Documents that match every
  // word still rank first.
  const minRequired = Math.max(1, Math.round(required.length * 0.6));
  return { hits: scoreIndex(concepts, query, minRequired), mode: "partial", concepts };
};

export const searchAll = (query: string): SearchHit[] => runSearch(query).hits;

// ---------------------------------------------------------------------------
// Grouped results for the Resources page

type DocOf<K extends SearchDoc["kind"]> = Extract<SearchDoc, { kind: K }>;

export type ResultGroup = "resources" | "practice" | "playbook";

export interface GroupedResults {
  resources: DocOf<"resource">[];
  topics: DocOf<"topic">[];
  videos: DocOf<"video">[];
  playbook: DocOf<"playbook">[];
  total: number;
  // Groups ordered by their best match, so "resume" leads with the resume step and video.
  order: ResultGroup[];
  topHit: SearchDoc | null;
  mode: SearchMode;
  // The query with typos fixed, when a correction was used ("behavorial" -> "behavioral").
  correctedQuery: string | null;
}

// Drop matches far weaker than the best one in their group (loose synonym hits).
const strongest = <K extends SearchDoc["kind"]>(hits: SearchHit[], kind: K, ratio: number) => {
  const group = hits.filter((hit) => hit.doc.kind === kind);
  const best = group[0]?.score ?? 0;
  return group.filter((hit) => hit.score >= best * ratio);
};

const correctedQueryFor = (query: string, concepts: Concept[]) => {
  const corrections = new Map(concepts.filter((c) => c.correction).map((c) => [c.word, c.correction as string]));
  if (corrections.size === 0) return null;
  return tokenize(query)
    .map((word) => corrections.get(word) ?? word)
    .join(" ");
};

export const searchResources = (query: string): GroupedResults => {
  const { hits, mode, concepts } = runSearch(query);
  const preferShort = concepts.some((concept) => concept.short);

  const resourceHits = strongest(hits, "resource", 0.35).slice(0, 6);
  const topicHits = strongest(hits, "topic", 0.5).slice(0, 3);
  const playbookHits = strongest(hits, "playbook", 0.5).slice(0, 4);

  // Videos: most relevant first, then shortest, so a short explainer beats a 45 minute mock.
  // "short"/"quick" sorts by length alone.
  const seen = new Set<string>();
  const videoHits = strongest(hits, "video", 0.4)
    .sort((a, b) => {
      const byScore = preferShort ? 0 : Math.round(b.score * 10) - Math.round(a.score * 10);
      if (byScore !== 0) return byScore;
      return (a.doc as DocOf<"video">).video.minutes - (b.doc as DocOf<"video">).video.minutes;
    })
    .filter((hit) => {
      const id = (hit.doc as DocOf<"video">).video.youtubeId;
      return seen.has(id) ? false : (seen.add(id), true);
    });

  const best = (group: SearchHit[]) => group.reduce((max, hit) => Math.max(max, hit.score), 0);
  const groupScores: [ResultGroup, number][] = [
    ["resources", best(resourceHits)],
    ["practice", Math.max(best(topicHits), best(videoHits))],
    ["playbook", best(playbookHits)],
  ];
  // Stable sort keeps Resources, Practice Interviews, Playbook on ties.
  const order = groupScores.sort((a, b) => b[1] - a[1]).map(([group]) => group);

  const shown = [...resourceHits, ...topicHits, ...videoHits, ...playbookHits];
  const topHit = shown.reduce<SearchHit | null>((top, hit) => (!top || hit.score > top.score ? hit : top), null);

  const resources = resourceHits.map((hit) => hit.doc as DocOf<"resource">);
  const topics = topicHits.map((hit) => hit.doc as DocOf<"topic">);
  const videos = videoHits.map((hit) => hit.doc as DocOf<"video">);
  const playbook = playbookHits.map((hit) => hit.doc as DocOf<"playbook">);
  const total = resources.length + topics.length + videos.length + playbook.length;

  return {
    resources,
    topics,
    videos,
    playbook,
    total,
    order,
    topHit: topHit?.doc ?? null,
    mode: total > 0 ? mode : "none",
    correctedQuery: total > 0 ? correctedQueryFor(query, concepts) : null,
  };
};

// Chips for an empty result: every Practice Interviews topic, then a few common asks.
export const SUGGESTED_SEARCHES = [
  ...PUBLIC_VIDEO_TOPICS.map((topic) => topic.title),
  "Mock interviews",
  "Resume",
  "Networking",
];
