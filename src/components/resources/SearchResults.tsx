import { useState } from "react";
import { ArrowDown, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import VideoTile from "@/components/resources/VideoTile";
import { RESOURCE_CATEGORIES } from "@/lib/resources";
import { SUGGESTED_SEARCHES, type GroupedResults, type ResultGroup, type SearchDoc } from "@/lib/search";

const VIDEO_LIMIT = 6;

type TopicDoc = Extract<SearchDoc, { kind: "topic" }>;
type PlaybookDoc = Extract<SearchDoc, { kind: "playbook" }>;

interface SearchResultsProps {
  query: string;
  results: GroupedResults;
  renderResource: (title: string) => React.ReactNode;
  onSearch: (query: string) => void;
  onClear: () => void;
  onSelectCategory: (slug: string) => void;
  onOpenTopic: (topic: TopicDoc) => void;
  onOpenPlaybook: (step: PlaybookDoc) => void;
}

const GroupHeading = ({ id, title, count }: { id: string; title: string; count: number }) => (
  <h2 id={id} tabIndex={-1} className="flex items-baseline gap-2 text-lg font-bold text-foreground mb-4 scroll-mt-24 outline-none">
    {title}
    {count > 0 && <span className="text-sm font-normal text-muted-foreground">{count}</span>}
  </h2>
);

const Suggestions = ({
  onSearch,
  onSelectCategory,
}: Pick<SearchResultsProps, "onSearch" | "onSelectCategory">) => (
  <div className="space-y-4">
    <div>
      <p className="text-sm font-semibold text-foreground mb-2">Popular searches</p>
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_SEARCHES.map((term) => (
          <Button key={term} type="button" variant="outline" size="sm" className="rounded-full" onClick={() => onSearch(term)}>
            {term}
          </Button>
        ))}
      </div>
    </div>
    <div>
      <p className="text-sm font-semibold text-foreground mb-2">Browse a category</p>
      <div className="flex flex-wrap gap-2">
        {RESOURCE_CATEGORIES.filter((category) => category.resources.length > 0).map((category) => (
          <Button
            key={category.slug}
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => onSelectCategory(category.slug)}
          >
            {category.title}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        ))}
      </div>
    </div>
  </div>
);

const SearchResults = ({
  query,
  results,
  renderResource,
  onSearch,
  onClear,
  onSelectCategory,
  onOpenTopic,
  onOpenPlaybook,
}: SearchResultsProps) => {
  // Keyed by query in the parent, so "show all" resets for each new search.
  const [showAllVideos, setShowAllVideos] = useState(false);
  const { resources, topics, videos, playbook, total, order, mode, correctedQuery } = results;
  const shownVideos = showAllVideos ? videos : videos.slice(0, VIDEO_LIMIT);

  const toggleVideos = () => {
    if (showAllVideos) {
      // Collapsing removes rows above the button, so bring the group heading back into view.
      requestAnimationFrame(() =>
        document.getElementById("search-practice-title")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
    setShowAllVideos((value) => !value);
  };

  const clearButton = (
    <Button type="button" variant="ghost" size="sm" onClick={onClear}>
      <X className="h-4 w-4" aria-hidden="true" />
      Clear search
    </Button>
  );

  if (total === 0) {
    return (
      <section aria-labelledby="search-empty-title" className="max-w-6xl mx-auto mb-12 rounded-xl border border-border bg-card p-5 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-5">
          <div className="min-w-0">
            <h2 id="search-empty-title" className="text-lg font-bold text-foreground break-words">
              Nothing matched "{query}"
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a search below, or scroll down to Practice Interviews.
            </p>
          </div>
          {clearButton}
        </div>
        <Suggestions onSearch={onSearch} onSelectCategory={onSelectCategory} />
      </section>
    );
  }

  const groups: Record<ResultGroup, React.ReactNode> = {
    resources:
      resources.length > 0 ? (
        <section key="resources" aria-labelledby="search-resources-title">
          <GroupHeading id="search-resources-title" title="Resources" count={resources.length} />
          <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {resources.map((doc) => (
              <li key={doc.id}>{renderResource(doc.title)}</li>
            ))}
          </ul>
        </section>
      ) : null,
    practice:
      topics.length > 0 || videos.length > 0 ? (
        <section key="practice" aria-labelledby="search-practice-title">
          <GroupHeading id="search-practice-title" title="Practice Interviews" count={topics.length + videos.length} />
          {topics.length > 0 && (
            <div className="mb-5">
              <p className="text-sm font-semibold text-foreground mb-2">Interview topics</p>
              <div className="flex flex-wrap gap-2">
                {topics.map((topic) => (
                  <Button
                    key={topic.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => onOpenTopic(topic)}
                  >
                    {topic.title} {topic.hasGuide ? "guide" : "videos"}
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                ))}
              </div>
            </div>
          )}
          {videos.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {shownVideos.map((doc) => (
                  <VideoTile key={doc.id} video={doc.video} topicTitle={doc.topicTitle} />
                ))}
              </div>
              {videos.length > VIDEO_LIMIT && (
                <Button type="button" variant="outline" className="mt-4" aria-expanded={showAllVideos} onClick={toggleVideos}>
                  {showAllVideos ? "Show fewer videos" : `Show all ${videos.length} videos`}
                </Button>
              )}
            </>
          )}
        </section>
      ) : null,
    playbook:
      playbook.length > 0 ? (
        <section key="playbook" aria-labelledby="search-playbook-title">
          <GroupHeading id="search-playbook-title" title="APM Playbook" count={playbook.length} />
          <ul className="grid gap-3 md:grid-cols-2">
            {playbook.map((step) => (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => onOpenPlaybook(step)}
                  className="group flex h-full w-full flex-col items-start rounded-lg border border-border bg-card p-4 text-left transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="text-sm font-semibold text-card-foreground group-hover:text-primary">{step.title}</span>
                  <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{step.summary}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary">
                    Open in the Playbook
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null,
  };

  return (
    <div className="max-w-6xl mx-auto mb-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 text-sm text-muted-foreground">
          <p className="break-words">
            {total} result{total !== 1 ? "s" : ""} for "{query}"
          </p>
          {correctedQuery && (
            <p className="mt-0.5 break-words">
              Showing results for <span className="font-semibold text-foreground">{correctedQuery}</span>
            </p>
          )}
          {mode === "partial" && <p className="mt-0.5">Few results matched every word, so close matches are included.</p>}
        </div>
        {clearButton}
      </div>

      {order.map((group) => groups[group])}
    </div>
  );
};

export default SearchResults;
