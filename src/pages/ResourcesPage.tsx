import { useState, useEffect, useMemo, useRef } from "react";
import AnimatedSection from "@/components/AnimatedSection";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Briefcase, Cpu, ArrowLeft, ArrowDown, ArrowRight, Search, TrendingUp, Star, BookOpen, Users, Lock, Crown, Video, Play, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Badge } from "@/components/ui/badge";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import PaidResourceModal from "@/components/PaidResourceModal";
import PremiumResourceModal from "@/components/PremiumResourceModal";
import PresidencyConnect from "@/components/PresidencyConnect";
import ApmPlaybook from "@/components/resources/ApmPlaybook";
import PracticeInterviews from "@/components/resources/PracticeInterviews";
import ResourcesFeedback from "@/components/resources/ResourcesFeedback";
import SearchResults from "@/components/resources/SearchResults";
import MemberPerksCallout, { MemberPerksStrip } from "@/components/resources/MemberPerksCallout";
import { RESOURCE_CATEGORIES, type ResourceIcon } from "@/lib/resources";
import { searchResources } from "@/lib/search";

interface Resource {
  title: string;
  description: string;
  url: string;
  image: string;
  tips?: string[];
  isPaid?: boolean;
  isPremium?: boolean;
  isFeatured?: boolean;
}

interface Category {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  resources: Resource[];
}

const ICON_MAP: Record<ResourceIcon, React.ReactNode> = {
  BookOpen: <BookOpen className="w-6 h-6" />,
  Video: <Video className="w-6 h-6" />,
  Briefcase: <Briefcase className="w-6 h-6" />,
  Users: <Users className="w-6 h-6" />,
  Cpu: <Cpu className="w-6 h-6" />,
};

const CATEGORIES: Category[] = RESOURCE_CATEGORIES.map((category) => ({
  id: category.slug,
  title: category.title,
  description: category.description,
  icon: ICON_MAP[category.icon],
  color: category.color,
  resources: category.resources.map((resource) => ({
    title: resource.title,
    description: resource.description,
    url: resource.url,
    image: resource.imageUrl ?? "",
    tips: resource.tips.length > 0 ? resource.tips : undefined,
    isPaid: resource.isPaid,
    isFeatured: resource.isFeatured,
  })),
}));

const FEATURED_RESOURCES = CATEGORIES.flatMap((category) =>
  category.resources.filter((resource) => resource.isFeatured).map((resource) => ({ resource, category })),
);

const resourceAnchorId = (title: string) => `resource-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

// Partner perks (isPaid) and premium resources stay member-only; everything else is public.
const isLockedFor = (resource: Resource, isPmaMember: boolean) =>
  !isPmaMember && (!!resource.isPaid || !!resource.isPremium);

const isInAppGuide = (resource: Resource) => {
  const url = resource.url?.trim() ?? "";
  return url === "" || url === "#";
};

const getDomain = (urlString: string) => {
  try {
    return new URL(urlString).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};

const getYouTubeId = (urlString: string) => {
  try {
    const url = new URL(urlString);
    const host = url.hostname.replace(/^(www|m)\./, "");
    if (host === "youtu.be") return url.pathname.split("/")[1] || null;
    if (host === "youtube.com" && url.pathname === "/watch") return url.searchParams.get("v");
    return null;
  } catch {
    return null;
  }
};

type ImageSource = { src: string; kind: "cover" | "video" | "favicon" };

const ResourceImage = ({ resource }: { resource: Resource }) => {
  const [sourceIndex, setSourceIndex] = useState(0);

  const sources: ImageSource[] = [];
  if (resource.image && (resource.image.startsWith("http") || resource.image.startsWith("/assets/"))) {
    sources.push({ src: resource.image, kind: "cover" });
  }
  const youTubeId = getYouTubeId(resource.url);
  if (youTubeId) {
    sources.push({ src: `https://img.youtube.com/vi/${youTubeId}/hqdefault.jpg`, kind: "video" });
  }
  const domain = getDomain(resource.url);
  if (domain) {
    sources.push({ src: `https://www.google.com/s2/favicons?domain=${domain}&sz=128`, kind: "favicon" });
  }

  const current = sources[sourceIndex];
  const handleError = () => setSourceIndex((i) => i + 1);

  if (!current) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5 text-primary/40 font-bold`}>
        <span className="text-4xl">{resource.title.charAt(0)}</span>
      </div>
    );
  }

  if (current.kind === "favicon") {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-white dark:bg-muted p-6`}>
        <img src={current.src} alt={resource.title} loading="lazy" className="w-16 h-16 object-contain" onError={handleError} />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <img
        src={current.src}
        alt={resource.title}
        loading="lazy"
        className="w-full h-full object-cover"
        onError={handleError}
      />
      {current.kind === "video" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-black/60 flex items-center justify-center">
            <Play className="w-5 h-5 text-white fill-current ml-0.5" />
          </div>
        </div>
      )}
    </div>
  );
};

// Badges sit in the image corners so logos stay readable. A locked card swaps the
// badge icon for a lock instead of dimming or covering the image.
const ResourceBadges = ({ resource, isPmaMember }: { resource: Resource; isPmaMember: boolean }) => {
  const isLocked = isLockedFor(resource, isPmaMember);
  const lockIcon = <Lock className="w-3 h-3 mr-1" aria-hidden="true" />;
  return (
    <>
      {resource.isPaid && (
        <Badge className="absolute top-2 right-2 text-xs px-2 py-0.5">
          {isLocked ? lockIcon : <Star className="w-3 h-3 mr-1 fill-current" />}
          Partner
          {isLocked && <span className="sr-only">, members only</span>}
        </Badge>
      )}
      {resource.isPremium && (
        <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground hover:bg-accent/80 text-xs px-2 py-0.5">
          {isLocked ? lockIcon : <Crown className="w-3 h-3 mr-1 fill-current" />}
          Premium
          {isLocked && <span className="sr-only">, members only</span>}
        </Badge>
      )}
    </>
  );
};

interface ResourceCardProps {
  resource: Resource;
  category: Category;
  isPmaMember: boolean;
  showCategory?: boolean;
  onOpen: (resource: Resource, categoryId: string, e?: React.MouseEvent) => Promise<void>;
}

const ResourceCard = ({ resource, category, isPmaMember, showCategory, onOpen }: ResourceCardProps) => {
  const isGuide = isInAppGuide(resource);
  const isLocked = isLockedFor(resource, isPmaMember);
  // Partner perks always open PaidResourceModal, and locked resources open their
  // members modal. Render those as real buttons with no partner href, so a
  // middle-click or "open in new tab" can't skip the modal.
  const opensModal = isLocked || !!resource.isPaid;
  const ListTag = isGuide ? "ol" : "ul";

  return (
    <Card
      id={resourceAnchorId(resource.title)}
      className={`h-full flex flex-col overflow-hidden bg-card border-border scroll-mt-24 ${isLocked ? "ring-1 ring-accent/40" : ""}`}
    >
      <div className="relative w-full aspect-video overflow-hidden bg-muted">
        <ResourceImage resource={resource} />
        <ResourceBadges resource={resource} isPmaMember={isPmaMember} />
      </div>
      <CardContent className="flex flex-col flex-1 p-5">
        {showCategory && (
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-5 h-5 rounded bg-gradient-to-r ${category.color} flex items-center justify-center text-white`}>
              <div className="scale-[0.6]">{category.icon}</div>
            </div>
            <span className="text-xs text-muted-foreground">{category.title}</span>
          </div>
        )}
        <h3 className="text-lg font-semibold leading-snug text-card-foreground mb-2">{resource.title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground mb-4">{resource.description}</p>

        {resource.tips && (
          <div className="mb-5">
            <h4 className="text-sm font-semibold text-foreground mb-2">{isGuide ? "How to do it" : "Tips"}</h4>
            <ListTag className={`${isGuide ? "list-decimal" : "list-disc"} pl-5 space-y-1.5`}>
              {resource.tips.map((tip, tipIdx) => (
                <li key={tipIdx} className="text-sm leading-relaxed text-foreground/90">
                  {tip}
                </li>
              ))}
            </ListTag>
          </div>
        )}

        {!isGuide && opensModal && (
          <Button
            type="button"
            className="mt-auto w-full"
            variant={isLocked ? "outline" : "default"}
            aria-haspopup="dialog"
            aria-label={isLocked ? `${resource.title}: members get access` : `Open ${resource.title}`}
            onClick={() => void onOpen(resource, category.id)}
          >
            {isLocked ? (
              <>
                <Lock className="w-4 h-4 mr-2" />
                Members get access
              </>
            ) : (
              "Open"
            )}
          </Button>
        )}

        {!isGuide && !opensModal && (
          <Button asChild className="mt-auto w-full">
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${resource.title}`}
              onClick={(e) => void onOpen(resource, category.id, e)}
            >
              Open
              <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

// Compact row for search results: title, one line of description and the same
// open/lock behavior as the full card (locked and partner items open their modal
// from a real button, never a link to the partner URL).
const ResourceRow = ({
  resource,
  category,
  isPmaMember,
  onOpen,
  onOpenGuide,
}: Omit<ResourceCardProps, "showCategory"> & { onOpenGuide: () => void }) => {
  const isGuide = isInAppGuide(resource);
  const isLocked = isLockedFor(resource, isPmaMember);
  const opensModal = isLocked || !!resource.isPaid;

  return (
    <div className="flex items-center gap-3 p-3 sm:p-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-sm sm:text-base font-semibold leading-snug text-card-foreground">{resource.title}</h3>
          {resource.isPaid && (
            <Badge variant="secondary" className="px-1.5 py-0 text-[11px]">
              {isLocked ? <Lock className="w-3 h-3 mr-1" aria-hidden="true" /> : <Star className="w-3 h-3 mr-1 fill-current" />}
              Partner
              {isLocked && <span className="sr-only">, members only</span>}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">{category.title}</span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{resource.description}</p>
      </div>

      {isGuide ? (
        <Button type="button" size="sm" variant="outline" className="shrink-0" aria-label={`Read ${resource.title}`} onClick={onOpenGuide}>
          Read
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      ) : opensModal ? (
        <Button
          type="button"
          size="sm"
          className="shrink-0"
          variant={isLocked ? "outline" : "default"}
          aria-haspopup="dialog"
          aria-label={isLocked ? `${resource.title}: members get access` : `Open ${resource.title}`}
          onClick={() => void onOpen(resource, category.id)}
        >
          {isLocked ? (
            <>
              <Lock className="w-4 h-4" aria-hidden="true" />
              Members
            </>
          ) : (
            "Open"
          )}
        </Button>
      ) : (
        <Button asChild size="sm" className="shrink-0">
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${resource.title}`}
            onClick={(e) => void onOpen(resource, category.id, e)}
          >
            Open
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </Button>
      )}
    </div>
  );
};

const ResourcesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  // The search lives in the URL (?q=) so a search can be shared or reloaded.
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") ?? "");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [focusedResource, setFocusedResource] = useState<string | null>(null);
  const { user, profile, isBlocked, loading: authLoading } = useAuth();
  const isPmaMember = !!profile?.is_pma_member && !isBlocked;
  const [selectedPaidResource, setSelectedPaidResource] = useState<{ title: string; url: string } | null>(null);
  const [selectedPremiumResource, setSelectedPremiumResource] = useState<{ title: string; url: string } | null>(null);
  // Lifted so search results can open a Practice Interviews tab or a Playbook step.
  const [practiceTopic, setPracticeTopic] = useState<string | undefined>(undefined);
  const [playbookStep, setPlaybookStep] = useState<string | undefined>(undefined);
  const [playbookCaseType, setPlaybookCaseType] = useState<string | undefined>(undefined);
  // While a search has results, Practice Interviews and the Playbook collapse to one link.
  const [browseOpen, setBrowseOpen] = useState(false);
  // An element to scroll to and focus once the next render lands (a tab, step or case card).
  const [pendingFocus, setPendingFocus] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Scroll to the top only when the category view changes, never while typing.
  useEffect(() => {
    if (focusedResource) {
      document.getElementById(resourceAnchorId(focusedResource))?.scrollIntoView({ behavior: "smooth", block: "center" });
      setFocusedResource(null);
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  useEffect(() => {
    if (!pendingFocus) return;
    // A newly selected tab panel can mount a frame or two after the state change, so
    // look for the target for a few frames before giving up.
    let frame = 0;
    let handle = 0;
    const tryFocus = () => {
      const target = pendingFocus.startsWith("[")
        ? document.querySelector<HTMLElement>(pendingFocus)
        : document.getElementById(pendingFocus);
      if (target) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        target.focus({ preventScroll: true });
        setPendingFocus(null);
      } else if (frame++ < 20) {
        handle = requestAnimationFrame(tryFocus);
      } else {
        setPendingFocus(null);
      }
    };
    tryFocus();
    return () => cancelAnimationFrame(handle);
  }, [pendingFocus]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const resourceParam = searchParams.get("resource");
    if (!resourceParam) return;

    const matchedResource = CATEGORIES.flatMap((cat) => cat.resources).find((r) => r.title === resourceParam);
    if (matchedResource?.isPaid) {
      setSelectedPaidResource({ title: matchedResource.title, url: matchedResource.url });
    }
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("resource");
        return next;
      },
      { replace: true },
    );
  }, [searchParams, setSearchParams]);

  const trackResourceClick = async (resource: Resource, categoryId: string, e?: React.MouseEvent) => {
    if (resource.isPaid) {
      e?.preventDefault();
      setSelectedPaidResource({ title: resource.title, url: resource.url });
      return;
    }

    if (resource.isPremium && !isPmaMember) {
      e?.preventDefault();
      setSelectedPremiumResource({ title: resource.title, url: resource.url });
      return;
    }

    await supabase.from("resource_clicks").insert({
      resource_title: resource.title,
      category_id: categoryId,
    });
  };

  const openResource = (resource: Resource, category: Category) => {
    if (resource.isPaid) {
      setSelectedPaidResource({ title: resource.title, url: resource.url });
    } else if (resource.isPremium && !isPmaMember) {
      setSelectedPremiumResource({ title: resource.title, url: resource.url });
    } else if (isInAppGuide(resource)) {
      setSearchQuery("");
      setFocusedResource(resource.title);
      setSelectedCategory(category.id);
    } else {
      void trackResourceClick(resource, category.id);
      window.open(resource.url, "_blank", "noopener,noreferrer");
    }
  };

  const openResourceByTitle = (title: string) => {
    for (const category of CATEGORIES) {
      const resource = category.resources.find((r) => r.title === title);
      if (resource) {
        openResource(resource, category);
        return;
      }
    }
  };

  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;
  const searchResults = useMemo(() => (trimmedQuery ? searchResources(trimmedQuery) : null), [trimmedQuery]);
  const hasResults = !!searchResults && searchResults.total > 0;

  // Keep ?q= in step with the box. Replace, not push, so typing doesn't fill the history.
  useEffect(() => {
    if ((searchParams.get("q") ?? "") === trimmedQuery) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (trimmedQuery) next.set("q", trimmedQuery);
        else next.delete("q");
        return next;
      },
      { replace: true },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trimmedQuery]);

  // A new search collapses Practice Interviews and the Playbook again.
  useEffect(() => {
    setBrowseOpen(false);
  }, [trimmedQuery]);

  // One persistent live region announces the count, after typing settles.
  useEffect(() => {
    const message = !searchResults
      ? ""
      : searchResults.total === 0
        ? `No results for ${trimmedQuery}`
        : `${searchResults.total} result${searchResults.total !== 1 ? "s" : ""} for ${trimmedQuery}`;
    const timer = window.setTimeout(() => setLiveMessage(message), 400);
    return () => window.clearTimeout(timer);
  }, [searchResults, trimmedQuery]);

  const focusSearch = () => requestAnimationFrame(() => searchInputRef.current?.focus());

  const clearSearch = () => {
    setSearchQuery("");
    focusSearch();
  };

  const runSearch = (term: string) => {
    setSearchQuery(term);
    focusSearch();
  };

  const findResource = (title: string) => {
    for (const category of CATEGORIES) {
      const resource = category.resources.find((r) => r.title === title);
      if (resource) return { resource, category };
    }
    return null;
  };

  const renderSearchResource = (title: string) => {
    const match = findResource(title);
    if (!match) return null;
    return (
      <ResourceRow
        resource={match.resource}
        category={match.category}
        isPmaMember={isPmaMember}
        onOpen={trackResourceClick}
        onOpenGuide={() => {
          setSearchQuery("");
          openResource(match.resource, match.category);
        }}
      />
    );
  };

  const openCategoryFromSearch = (slug: string) => {
    setSearchQuery("");
    setSelectedCategory(slug);
  };

  const nonEmptyCategories = CATEGORIES.filter((category) => category.resources.length > 0);

  const selectedCategoryData = selectedCategory ? CATEGORIES.find((c) => c.id === selectedCategory) : null;

  if (authLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-background text-foreground">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 md:pt-24 pb-12 md:pb-20 bg-background text-foreground overflow-x-hidden">
      <div className="container max-w-6xl mx-auto px-4 md:px-6 max-w-full">
        <AnimatedSection animation="slide-up">
          <div className="w-full max-w-3xl mx-auto text-center mb-8 px-2 md:px-0">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 break-words">
              PM{" "}
              <span className="text-gradient bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent break-words">
                Content Library
              </span>
            </h1>
            <p className="text-base text-muted-foreground mb-6">
              Everything you need to excel in your product management journey
            </p>

            {!selectedCategory && (
              <div className="relative w-full max-w-xl mx-auto px-4 md:px-0">
                <Search className="absolute left-7 md:left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  ref={searchInputRef}
                  type="search"
                  placeholder="Search interview prep, videos, resources..."
                  aria-label="Search resources, practice interview videos and the APM Playbook"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && searchQuery) {
                      e.preventDefault();
                      clearSearch();
                    }
                  }}
                  className="pl-10 pr-12 py-6 text-base w-full max-w-full [&::-webkit-search-cancel-button]:hidden"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear search"
                    className="absolute right-6 md:right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
        </AnimatedSection>

        {!isPmaMember && <MemberPerksStrip isLoggedIn={!!user} />}

        <p className="sr-only" role="status" aria-live="polite">
          {liveMessage}
        </p>

        {!selectedCategory && searchResults && (
          <SearchResults
            key={trimmedQuery}
            query={trimmedQuery}
            results={searchResults}
            renderResource={renderSearchResource}
            onSearch={runSearch}
            onClear={clearSearch}
            onSelectCategory={openCategoryFromSearch}
            onOpenTopic={(topic) => {
              setPracticeTopic(topic.topicSlug);
              setBrowseOpen(true);
              setPendingFocus(`practice-topic-${topic.topicSlug}`);
            }}
            onOpenPlaybook={(step) => {
              setPlaybookStep(step.stepId);
              if (step.caseTypeId) setPlaybookCaseType(step.caseTypeId);
              setBrowseOpen(true);
              setPendingFocus(step.caseTypeId ? `[data-case-panel="${step.caseTypeId}"]` : `playbook-step-${step.stepId}`);
            }}
          />
        )}

        {/* While a search has results, the full sections collapse to one link so results stay the focus. */}
        {!selectedCategory && hasResults && !browseOpen && (
          <div className="max-w-6xl mx-auto mb-12 border-t border-border pt-6">
            <Button
              type="button"
              variant="outline"
              className="h-auto w-full justify-between whitespace-normal py-3 text-left sm:w-auto"
              onClick={() => {
                setBrowseOpen(true);
                setPendingFocus("practice-interviews-title");
              }}
            >
              Browse all Practice Interviews and the APM Playbook
              <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Button>
          </div>
        )}

        {/* While searching, Practice Interviews comes first so it's never a dead end. */}
        {!selectedCategory && isSearching && (!hasResults || browseOpen) && (
          <PracticeInterviews activeTopic={practiceTopic} onTopicChange={setPracticeTopic} />
        )}

        {!selectedCategory && (!isSearching || !hasResults || browseOpen) && (
          <ApmPlaybook
            onSelectCategory={openCategoryFromSearch}
            onOpenResource={openResourceByTitle}
            activeStep={playbookStep}
            onStepChange={setPlaybookStep}
            caseType={playbookCaseType}
            onCaseTypeChange={setPlaybookCaseType}
          />
        )}

        {!selectedCategory && !isSearching && (
          <PracticeInterviews activeTopic={practiceTopic} onTopicChange={setPracticeTopic} />
        )}

        {/* Presidency contact details and booking stay a member perk. */}
        {!selectedCategory && !isSearching && (isPmaMember ? <PresidencyConnect /> : <MemberPerksCallout isLoggedIn={!!user} />)}

        {/* Most Useful Resources Carousel */}
        {!selectedCategory && !isSearching && FEATURED_RESOURCES.length > 0 && (
          <AnimatedSection animation="fade-in">
            <div className="max-w-6xl mx-auto mb-12">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-primary" />
                <h2 className="text-lg font-bold">Most Useful Resources</h2>
              </div>
              <div className="overflow-hidden">
              <Carousel className="w-full" opts={{ loop: true }}>
                <CarouselContent className="-ml-2 md:-ml-4">
                  {FEATURED_RESOURCES.map(({ resource, category }, idx) => (
                    <CarouselItem key={idx} className="pl-2 md:pl-4 basis-4/5 sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                      <Card
                        className={`h-full bg-card/80 backdrop-blur-sm border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer ${isLockedFor(resource, isPmaMember) ? 'ring-1 ring-accent/40' : ''}`}
                        onClick={() => openResource(resource, category)}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-center gap-1.5 mb-2">
                            <div
                              className={`w-5 h-5 shrink-0 rounded bg-gradient-to-r ${category.color} flex items-center justify-center text-white`}
                            >
                              <div className="scale-[0.6]">{category.icon}</div>
                            </div>
                            <span className="text-xs text-muted-foreground line-clamp-1">{category.title}</span>
                          </div>

                          <div className="w-full aspect-video rounded-md overflow-hidden bg-muted mb-2 relative">
                            <ResourceImage resource={resource} />
                            <ResourceBadges resource={resource} isPmaMember={isPmaMember} />
                          </div>
                          <h3 className="text-sm font-semibold leading-snug mb-1 text-card-foreground line-clamp-2">
                            {resource.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-muted-foreground line-clamp-3">
                            {resource.description}
                          </p>
                        </CardContent>
                      </Card>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
              </div>
            </div>
          </AnimatedSection>
        )}

        {selectedCategory ? (
          // Detail View
          <div className="max-w-6xl mx-auto">
            <button
              onClick={() => setSelectedCategory(null)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to all categories
            </button>

            {selectedCategoryData && (
              <AnimatedSection animation="fade-in">
                <div className="mb-8">
                  <div
                    className={`inline-flex items-center gap-3 bg-gradient-to-r ${selectedCategoryData.color} p-4 rounded-lg text-white mb-4`}
                  >
                    {selectedCategoryData.icon}
                    <h2 className="text-2xl font-bold">{selectedCategoryData.title}</h2>
                  </div>
                  <p className="text-lg text-muted-foreground">{selectedCategoryData.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {selectedCategoryData.resources.map((resource, idx) => (
                    <AnimatedSection key={`${selectedCategoryData.id}-${resource.title}`} animation="slide-up" delay={idx * 50} className="h-full">
                      <ResourceCard
                        resource={resource}
                        category={selectedCategoryData}
                        isPmaMember={isPmaMember}
                        onOpen={trackResourceClick}
                      />
                    </AnimatedSection>
                  ))}
                </div>
              </AnimatedSection>
            )}
          </div>
        ) : isSearching ? null : (
          // Category Grid View
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {nonEmptyCategories.map((category, idx) => (
              <AnimatedSection key={category.id} animation="slide-up" delay={idx * 100}>
                <Card
                  className="h-full bg-card/80 backdrop-blur-sm border-border hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer group"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <CardContent className="p-5">
                    <div
                      className={`w-12 h-12 rounded-lg bg-gradient-to-r ${category.color} flex items-center justify-center mb-4 text-white group-hover:scale-110 transition-transform`}
                    >
                      {category.icon}
                    </div>
                    <h3 className="text-lg font-semibold mb-2 text-card-foreground group-hover:text-primary transition-colors truncate">
                      {category.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2 break-words">{category.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {category.resources.length} resources
                      </span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                      </svg>
                    </div>
                  </CardContent>
                </Card>
              </AnimatedSection>
            ))}
          </div>
        )}

        <ResourcesFeedback />
      </div>

      {/* Paid Resource Modal */}
      <PaidResourceModal
        isOpen={!!selectedPaidResource}
        onClose={() => setSelectedPaidResource(null)}
        resourceTitle={selectedPaidResource?.title || ""}
        resourceUrl={selectedPaidResource?.url || ""}
        isAuthenticated={!!user}
        isPmaMember={isPmaMember}
      />

      {/* Premium Resource Modal */}
      <PremiumResourceModal
        isOpen={!!selectedPremiumResource}
        onClose={() => setSelectedPremiumResource(null)}
        resourceTitle={selectedPremiumResource?.title || ""}
        resourceUrl={selectedPremiumResource?.url || ""}
        isAuthenticated={!!user}
        isPmaMember={isPmaMember}
      />
    </div>
  );
};

export default ResourcesPage;
