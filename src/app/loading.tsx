import { Skeleton } from "@/components/ui/skeleton";

const BARS = ["#e11d48", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];

export default function Loading() {
  return (
    <div className="loading-delayed mx-auto max-w-7xl px-3 py-8 sm:px-4 lg:px-6" role="status">
      <span className="sr-only">Loading page</span>
      <div className="mb-8 flex h-10 items-end gap-1.5" aria-hidden>
        {BARS.map((color, i) => (
          <span key={color} className="loading-bar h-10 w-2.5 rounded-full" style={{ backgroundColor: color, animationDelay: `${i * 110}ms` }} />
        ))}
      </div>
      <Skeleton className="h-10 w-2/3 max-w-md" />
      <Skeleton className="mt-4 h-4 w-full max-w-2xl" />
      <Skeleton className="mt-2 h-4 w-4/5 max-w-xl" />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/5] w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
