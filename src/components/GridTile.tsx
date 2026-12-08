import Link from "next/link";
import { videoEmbed } from "@/lib/video";
import { Cover } from "./Cover";

/**
 * A square picture tile for photo-grid layouts (profiles, Explore): the work's cover,
 * with a small mark for video or for sale, and the title on hover.
 */
export function GridTile({
  href,
  slug,
  title,
  category,
  coverFile,
  coverTheme,
  coverPattern,
  videoUrl,
  forSale = false,
  tall = false,
  eager = false,
}: {
  href: string;
  slug: string;
  title: string;
  category: string;
  coverFile: string | null;
  coverTheme?: string | null;
  coverPattern?: string | null;
  videoUrl?: string | null;
  forSale?: boolean;
  /** Spans two rows, for the larger tile in an Explore block; "left" or "right" pins its column. */
  tall?: false | "left" | "right";
  eager?: boolean;
}) {
  const video = videoUrl ? videoEmbed(videoUrl) : null;
  const pictureless = !coverFile && !video?.thumbnail;
  return (
    <Link
      href={href}
      aria-label={title}
      className={`group relative block overflow-hidden bg-field [&>img]:absolute [&>img]:inset-0 [&>svg]:absolute [&>svg]:inset-0 ${tall ? `row-span-2 ${tall === "left" ? "col-start-1" : "col-start-3"}` : "aspect-square"}`}
    >
      {!coverFile && video?.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element -- thumbnails come straight from the video's host
        <img src={video.thumbnail} alt="" loading={eager ? "eager" : "lazy"} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      ) : (
        <Cover
          slug={slug}
          category={category}
          coverFile={coverFile}
          theme={coverTheme}
          pattern={coverPattern}
          title=""
          eager={eager}
          sizes="(min-width: 768px) 320px, 34vw"
        />
      )}
      {pictureless && (
        <span className="absolute inset-x-2 bottom-2 line-clamp-3 rounded-md bg-card/90 px-2 py-1.5 text-[12px] font-semibold leading-snug text-ink sm:text-sm">
          {title}
        </span>
      )}
      {(video || forSale) && (
        <span className="absolute right-2 top-2 text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]" aria-hidden>
          {video ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <path d="M10 8.5v7l6-3.5z" fill="currentColor" />
            </svg>
          ) : (
            <BagIcon className="h-5 w-5" />
          )}
        </span>
      )}
      {!pictureless && (
        <span className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-black/60 via-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100 max-sm:hidden">
          <span className="line-clamp-2 text-sm font-semibold text-white">{title}</span>
        </span>
      )}
    </Link>
  );
}

export function BagIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export function GridIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
    </svg>
  );
}
