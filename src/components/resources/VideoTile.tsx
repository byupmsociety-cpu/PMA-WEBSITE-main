import { Badge } from "@/components/ui/badge";
import type { LibraryVideo } from "@/lib/videoLibrary";

const VideoTile = ({ video, topicTitle }: { video: LibraryVideo; topicTitle?: string }) => (
  <a
    href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={`${video.title}, ${video.minutes} min${video.startHere ? ", start here" : ""} (opens YouTube in a new tab)`}
    className={`group flex h-full flex-col overflow-hidden rounded-lg border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
      video.startHere ? "border-primary/40" : "border-border"
    }`}
  >
    <div className="relative aspect-video w-full overflow-hidden bg-muted">
      <img
        src={`https://i.ytimg.com/vi/${video.youtubeId}/mqdefault.jpg`}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover"
      />
      {video.startHere && (
        <Badge className="absolute left-2 top-2 px-2 py-0.5 text-[11px] font-semibold">Start here</Badge>
      )}
      <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-xs font-medium text-white">
        {video.minutes} min
      </span>
    </div>
    <div className="flex flex-1 flex-col p-3">
      <h5 className="line-clamp-2 text-sm font-semibold leading-snug text-card-foreground transition-colors group-hover:text-primary">
        {video.title}
      </h5>
      {topicTitle && <p className="mt-1 text-xs text-muted-foreground">{topicTitle}</p>}
    </div>
  </a>
);

export default VideoTile;
