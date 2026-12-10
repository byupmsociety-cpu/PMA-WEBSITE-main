// Resources search: one index over the resource links, the public Practice Interviews
// videos and guides, and the APM Playbook. Pure functions, no React, so it can be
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
const SUFFIXES: [string, string][] = [
  ["ations", "at"],
  ["ation", "at"],
  ["ings", ""],
  ["ions", ""],
  ["ing", ""],
  ["ion", ""],
  ["ies", "y"],
  ["ed", ""],
  ["es", ""],
  ["al", ""],
  ["s", ""],
  ["e", ""],
];

export const stem = (word: string) => {
  if (word.length <= 3 || word.endsWith("ss")) return word;
  for (const [suffix, replacement] of SUFFIXES) {
    if (word.endsWith(suffix)) {
      const base = word.slice(0, -suffix.length) + replacement;
      if (base.length >= 3) return base;
    }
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

const SYNONYMS: Record<string, string[]> = {
  case: ["product sense", "product strategy", "product design", "case question"],
  "case study": ["case"],
  behavioral: ["leadership", "stpar", "star method", "tell me about yourself", "story bank"],
  behavior: ["behavioral"],
  behaviour: ["behavioral"],
  behavioural: ["behavioral"],
  leadership: ["behavioral"],
  star: ["stpar", "behavioral"],
  "star method": ["stpar", "behavioral", "story bank", "situation task action result"],
  stpar: ["star method", "behavioral"],
  "tell me about yourself": ["introductions", "behavioral", "story bank", "why pm"],
  tmay: ["tell me about yourself", "introductions", "behavioral"],
  introduction: ["tell me about yourself", "behavioral"],
  mock: ["practice interview", "mock interview"],
  "mock interview": ["mock", "practice interview"],
  "practice interview": ["mock"],
  metrics: ["analytical", "execution", "north star", "measure"],
  kpi: ["metrics", "north star"],
  analytical: ["metrics", "execution"],
  execution: ["metrics", "analytical"],
  "root cause": ["execution", "analytical", "decline", "drop"],
  networking: ["network", "coffee chat", "community", "referral"],
  network: ["networking", "coffee chat"],
  "coffee chat": ["networking", "network"],
  community: ["networking"],
  referral: ["networking", "coffee chat"],
  estimation: ["estimate", "market sizing", "guesstimate"],
  estimate: ["estimation"],
  guesstimate: ["estimation", "estimate"],
  "market sizing": ["estimation", "estimate"],
  sizing: ["estimation"],
  "product sense": ["product design", "favorite product"],
  "product design": ["product sense"],
  design: ["product sense", "product design"],
  strategy: ["product strategy"],
  technical: ["system design"],
  "system design": ["technical"],
  resume: ["cv"],
  cv: ["resume"],
  internship: ["intern", "apm"],
  job: ["postings", "apm list", "applications"],
  deadline: ["applications", "recruiting calendar", "apm list"],
  ai: ["build with ai", "cursor", "lovable", "claude code"],
};

// Words that say "interview prep" without saying which kind. They only boost results
// when the query has other words, so "case interview" means "case".
const GENERIC = new Set([
  "pm",
  "product",
  "manager",
  "interview",
  "question",
  "video",
  "prep",
  "help",
  "resource",
  "guide",
  "tip",
  "learn",
  "example",
]);

const STOP_WORDS = new Set([
  "a", "an", "the", "for", "to", "of", "and", "in", "on", "how", "i", "me", "my", "with", "is", "do", "what",
  "about", "your", "you", "can", "should", "where", "find", "get", "are", "be", "at", "by", "it", "this", "that",
  "or", "from", "as", "some", "any", "best", "good", "need",
]);

const SYNONYMS_BY_STEM = new Map<string, string[]>();
for (const [key, values] of Object.entries(SYNONYMS)) {
  // Keys that stem alike ("behavioral", "behavior") pool their synonyms.
  const stemmed = tokenize(key).map(stem).join(" ");
  SYNONYMS_BY_STEM.set(stemmed, [...new Set([...(SYNONYMS_BY_STEM.get(stemmed) ?? []), ...values])]);
}
const PHRASE_KEYS = [...SYNONYMS_BY_STEM.keys()]
  .filter((key) => key.includes(" "))
  .map((key) => key.split(" "))
  .sort((a, b) => b.length - a.length);
const GENERIC_STEMS = new Set([...GENERIC].map(stem));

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
  | (BaseDoc & { kind: "topic"; topicSlug: string; description: string; videoCount: number })
  | (BaseDoc & { kind: "playbook"; stepId: string; caseTypeId?: string; summary: string });

interface IndexedDoc {
  doc: SearchDoc;
  fields: Field[];
}

const field = (text: string | string[], weight: number): Field => {
  const tokens = tokenize(Array.isArray(text) ? text.join(" . ") : text);
  return { tokens, stems: tokens.map(stem), weight };
};

const buildIndex = (): IndexedDoc[] => {
  const docs: IndexedDoc[] = [];

  for (const category of RESOURCE_CATEGORIES) {
    for (const resource of category.resources) {
      docs.push({
        doc: { kind: "resource", id: `resource:${resource.title}`, title: resource.title, categorySlug: category.slug },
        fields: [
          field(resource.title, 3),
          field(category.title, 2),
          field(resource.description, 1.5),
          field(resource.tips, 1),
          field(category.description, 1),
        ],
      });
    }
  }

  for (const topic of PUBLIC_VIDEO_TOPICS) {
    const guide = topic.guide;
    if (guide) {
      docs.push({
        doc: {
          kind: "topic",
          id: `topic:${topic.slug}`,
          title: topic.title,
          topicSlug: topic.slug,
          description: topic.description,
          videoCount: topic.videos.length,
        },
        fields: [
          field(topic.title, 3),
          field(topic.description, 1.5),
          field([guide.tests, guide.where, ...guide.approach, ...guide.works, ...guide.hurts], 1),
          field("Practice Interviews interview guide", 0.8),
        ],
      });
    }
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
          field(video.title, 3),
          field(topic.title, 2),
          field(topic.description, 1.2),
          field("Practice Interviews video", 0.8),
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

  for (const step of PLAYBOOK_STEPS) {
    docs.push({
      doc: { kind: "playbook", id: `playbook:${step.id}`, title: step.title, stepId: step.id, summary: step.lede },
      fields: [
        field([step.title, step.shortTitle], 3),
        field(step.lede, 1.5),
        field([step.callout, ...step.lists.flatMap((list) => [list.heading, ...list.items]), ...(stepExtras[step.id] ?? [])], 1),
        field([...step.links.map((link) => link.label), "APM Playbook"], 0.8),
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
        field(type.title, 3),
        field("case question types", 2),
        field(type.examples, 1.5),
        field([...type.framework, "Interview prep APM Playbook"], 1),
      ],
    });
  }

  return docs;
};

const INDEX = buildIndex();

const VOCABULARY = [...new Set(INDEX.flatMap((entry) => entry.fields.flatMap((f) => f.tokens)))];
const VOCABULARY_STEMS = new Set(VOCABULARY.map(stem));

const inVocabulary = (word: string) =>
  VOCABULARY_STEMS.has(stem(word)) || (word.length >= 3 && VOCABULARY.some((token) => token.startsWith(word)));

// Closest real words for a likely typo: one edit for 5 to 7 letters, two for longer words.
const typoCorrections = (word: string) => {
  if (word.length < 5 || /\d/.test(word) || inVocabulary(word)) return [];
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
  return best <= allowed ? matches : [];
};

// ---------------------------------------------------------------------------
// Query parsing

interface Alternative {
  stems: string[];
  weight: number;
}

interface Concept {
  alternatives: Alternative[];
  optional: boolean;
}

const MAX_QUERY_WORDS = 10;

const alternative = (text: string, weight: number): Alternative => ({ stems: tokenize(text).map(stem), weight });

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
      });
      i += phrase.length;
      continue;
    }

    const word = words[i];
    i += 1;
    if (STOP_WORDS.has(word)) continue;

    const alternatives: Alternative[] = [{ stems: [stem(word)], weight: 1 }, ...synonymAlternatives([stem(word)])];
    for (const correction of typoCorrections(word)) {
      alternatives.push({ stems: [stem(correction)], weight: 0.8 }, ...synonymAlternatives([stem(correction)]));
    }
    concepts.push({ alternatives, optional: GENERIC_STEMS.has(stem(word)) });
  }

  // A query made only of generic words ("mock interview videos" minus "mock") still has to match them.
  if (concepts.every((concept) => concept.optional)) concepts.forEach((concept) => (concept.optional = false));
  return concepts;
};

// ---------------------------------------------------------------------------
// Matching

const wordMatch = (queryStem: string, tokenStem: string, token: string) => {
  if (tokenStem === queryStem) return 1;
  if (queryStem.length >= 3 && (token.startsWith(queryStem) || tokenStem.startsWith(queryStem))) return 0.75;
  return 0;
};

const alternativeScore = (alt: Alternative, f: Field) => {
  if (alt.stems.length === 1) {
    let best = 0;
    for (let t = 0; t < f.stems.length && best < 1; t++) best = Math.max(best, wordMatch(alt.stems[0], f.stems[t], f.tokens[t]));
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

export const searchAll = (query: string): SearchHit[] => {
  const concepts = parseQuery(query);
  if (!concepts.some((concept) => !concept.optional)) return [];
  const fullPhrase = normalize(query);

  const hits: SearchHit[] = [];
  for (const entry of INDEX) {
    let score = 0;
    let matched = true;
    for (const concept of concepts) {
      const s = conceptScore(concept, entry.fields);
      if (concept.optional) {
        score += s * 0.3;
      } else if (s === 0) {
        matched = false;
        break;
      } else {
        score += s;
      }
    }
    if (!matched) continue;
    if (fullPhrase.includes(" ") && normalize(entry.doc.title).includes(fullPhrase)) score += 2;
    hits.push({ doc: entry.doc, score });
  }
  return hits.sort((a, b) => b.score - a.score);
};

// ---------------------------------------------------------------------------
// Grouped results for the Resources page

type DocOf<K extends SearchDoc["kind"]> = Extract<SearchDoc, { kind: K }>;

export interface GroupedResults {
  resources: DocOf<"resource">[];
  topics: DocOf<"topic">[];
  videos: DocOf<"video">[];
  playbook: DocOf<"playbook">[];
  total: number;
}

// Drop matches far weaker than the best one in their group (loose synonym hits).
const strongest = <K extends SearchDoc["kind"]>(hits: SearchHit[], kind: K, ratio: number) => {
  const group = hits.filter((hit) => hit.doc.kind === kind);
  const best = group[0]?.score ?? 0;
  return group.filter((hit) => hit.score >= best * ratio);
};

export const searchResources = (query: string): GroupedResults => {
  const hits = searchAll(query);

  const resources = strongest(hits, "resource", 0.35).map((hit) => hit.doc as DocOf<"resource">);
  const topics = strongest(hits, "topic", 0.5)
    .slice(0, 3)
    .map((hit) => hit.doc as DocOf<"topic">);
  const playbook = strongest(hits, "playbook", 0.5)
    .slice(0, 4)
    .map((hit) => hit.doc as DocOf<"playbook">);

  // Videos: most relevant first, then shortest, so a short explainer beats a 45 minute mock.
  const seen = new Set<string>();
  const videos = strongest(hits, "video", 0.4)
    .sort((a, b) => {
      const byScore = Math.round(b.score * 10) - Math.round(a.score * 10);
      if (byScore !== 0) return byScore;
      const av = (a.doc as DocOf<"video">).video;
      const bv = (b.doc as DocOf<"video">).video;
      return av.minutes - bv.minutes;
    })
    .map((hit) => hit.doc as DocOf<"video">)
    .filter((doc) => (seen.has(doc.video.youtubeId) ? false : (seen.add(doc.video.youtubeId), true)));

  return {
    resources,
    topics,
    videos,
    playbook,
    total: resources.length + topics.length + videos.length + playbook.length,
  };
};

// Chips for an empty result: interview rounds first, then the resource categories.
export const SUGGESTED_SEARCHES = [
  ...PUBLIC_VIDEO_TOPICS.filter((topic) => topic.guide).map((topic) => topic.title),
  "Mock interviews",
  "Networking",
];
