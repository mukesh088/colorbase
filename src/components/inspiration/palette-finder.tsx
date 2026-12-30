"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { PaletteGrid } from "@/components/inspiration/palette-tile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COLOR_GROUPS, type ColorGroup, type FinderItem } from "@/lib/inspiration/browse";
import { cn } from "@/lib/utils";

/**
 * Search and color filter. State stays in the page (no query parameters), so
 * filtering never creates duplicate URLs. `children` show until a filter is on;
 * without children the full grid shows.
 */
export function PaletteFinder({
  items,
  children,
  showSearch = true,
  suggestions = [],
}: {
  items: FinderItem[];
  children?: ReactNode;
  showSearch?: boolean;
  suggestions?: string[];
}) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<ColorGroup | null>(null);
  const inputId = useId();
  const active = query.trim() !== "" || group !== null;

  const results = useMemo(() => {
    const words = query.toLowerCase().replace(/-/g, " ").split(/\s+/).filter(Boolean);
    return items.filter((item) => (!group || item.groups.includes(group)) && words.every((w) => item.text.includes(w)));
  }, [items, query, group]);

  const available = COLOR_GROUPS.filter((g) => items.some((item) => item.groups.includes(g.id)));
  const clear = () => {
    setQuery("");
    setGroup(null);
  };

  return (
    <>
      <div className="mt-6 space-y-4">
        {showSearch && (
          <div className="max-w-2xl">
            <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
              Search by color, mood, theme or occasion
            </label>
            <div className="relative">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" aria-hidden />
              <Input
                id={inputId}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try sage, cozy or winter wedding"
                className="h-12 rounded-xl pl-10 text-base"
                autoComplete="off"
              />
            </div>
            {suggestions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuery(s)}
                    className="border-border/70 bg-card text-muted-foreground hover:text-foreground hover:border-primary/40 min-h-9 rounded-full border px-3 text-xs"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div role="group" aria-label="Browse by color">
          <p className="mb-2 text-sm font-medium">Browse by color</p>
          <div className="flex flex-wrap gap-2">
            {available.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={group === g.id}
                onClick={() => setGroup(group === g.id ? null : g.id)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm transition-colors",
                  group === g.id ? "border-primary bg-[var(--primary-soft)] font-medium" : "border-border/70 bg-card hover:border-primary/40"
                )}
              >
                <span className="h-5 w-5 rounded-full border border-black/10" style={{ backgroundColor: g.hex }} aria-hidden />
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="sr-only" role="status">
        {active ? `${results.length} palettes found` : ""}
      </p>

      {active || !children ? (
        <section className="mt-8" aria-label="Palettes">
          {active && (
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm font-medium">
                {results.length} {results.length === 1 ? "palette" : "palettes"}
              </p>
              <Button type="button" variant="outline" size="sm" onClick={clear}>
                <X /> Clear filters
              </Button>
            </div>
          )}
          {results.length ? (
            <PaletteGrid items={results} eager={children ? 0 : 2} />
          ) : (
            <p className="border-border/70 bg-card text-muted-foreground rounded-2xl border p-6 text-sm">
              No palettes match yet. Try a single color or mood, or clear the filters to see everything.
            </p>
          )}
        </section>
      ) : (
        children
      )}
    </>
  );
}
