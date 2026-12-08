import { GridTile } from "./GridTile";
import { Fragment } from "react";
import type { FeedItem } from "@/lib/feed";
import { ListingCard } from "./ListingCard";
import { Reveal } from "./Reveal";
import { PostCard } from "./PostCard";

// `reveal` staggers each card in as it scrolls into view.
export function FeedGrid({ items, reveal = false }: { items: FeedItem[]; reveal?: boolean }) {
  return (
    <div className="grid gap-3 max-sm:-mx-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {items.map((item, i) => {
        const card =
          item.kind === "listing" ? <ListingCard listing={item.listing} /> : <PostCard post={item.post} />;
        const key = item.kind === "listing" ? `listing-${item.listing.id}` : `post-${item.post.id}`;
        return reveal ? (
          <Reveal key={key} delay={(i % 3) * 90} className="grid">
            {card}
          </Reveal>
        ) : (
          <Fragment key={key}>{card}</Fragment>
        );
      })}
    </div>
  );
}

/**
 * The Explore mosaic: a tight three-column grid of square covers, where every
 * block of ten has one tall tile, alternating right and left.
 */
export function ExploreGrid({ items }: { items: FeedItem[] }) {
  return (
    <div className="grid grid-flow-dense grid-cols-3 gap-0.5 max-sm:-mx-4">
      {items.map((item, i) => {
        const slot = i % 10;
        const tall = slot === 2 ? "right" : slot === 5 ? "left" : false;
        const eager = i < 6;
        if (item.kind === "listing") {
          const l = item.listing;
          return <GridTile key={`listing-${l.id}`} href={`/listing/${l.slug}`} slug={l.slug} title={l.title} category={l.category} coverFile={l.coverFile} coverTheme={l.coverTheme} coverPattern={l.coverPattern} forSale tall={tall} eager={eager} />;
        }
        const p = item.post;
        return <GridTile key={`post-${p.id}`} href={`/journal/${p.slug}`} slug={p.slug} title={p.title} category={p.category} coverFile={p.coverFile} coverTheme={p.coverTheme} coverPattern={p.coverPattern} videoUrl={p.videoUrl} tall={tall} eager={eager} />;
      })}
    </div>
  );
}
