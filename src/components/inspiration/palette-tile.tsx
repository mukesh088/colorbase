import Link from "next/link";
import type { FinderItem } from "@/lib/inspiration/browse";
import { cn } from "@/lib/utils";

/** Artwork card used in every inspiration grid. */
export function PaletteTile({ item, eager = false, className }: { item: FinderItem; eager?: boolean; className?: string }) {
  return (
    <article className={cn(!eager && "reveal", "card-lift border-border/70 bg-card relative overflow-hidden rounded-2xl border shadow-[var(--shadow-sm)]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.image}
        alt={item.imageAlt}
        width={720}
        height={900}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="artwork aspect-[4/5] w-full object-cover"
      />
      <div className="flex h-8 sm:h-10" aria-hidden>
        {item.colors.map((c) => (
          <span key={c.hex} className="flex-1" style={{ backgroundColor: c.hex }} />
        ))}
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="font-display text-sm leading-snug font-semibold tracking-tight sm:text-base">
          <Link
            prefetch={false}
            href={`/inspiration/${item.slug}`}
            className="focus-visible:after:ring-ring after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2"
          >
            {item.title}
            <span className="sr-only"> color palette</span>
          </Link>
        </h3>
        <p className="text-muted-foreground mt-1 hidden text-xs leading-relaxed sm:line-clamp-2">{item.description}</p>
      </div>
    </article>
  );
}

export function PaletteGrid({ items, eager = 0 }: { items: FinderItem[]; eager?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
      {items.map((item, i) => (
        <PaletteTile key={item.slug} item={item} eager={i < eager} />
      ))}
    </div>
  );
}
