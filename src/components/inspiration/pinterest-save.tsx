"use client";

import { Pin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { absoluteUrl } from "@/lib/utils";

/** Opens Pinterest's own save dialog with this page, image and description. Loads no Pinterest script. */
export function PinterestSave({
  slug,
  category,
  title,
  description,
  image,
}: {
  slug: string;
  category: string;
  title: string;
  description: string;
  image: string;
}) {
  const params = new URLSearchParams({
    url: absoluteUrl(`/inspiration/${slug}`),
    media: absoluteUrl(image),
    description: `${title} color palette with HEX codes. ${description}`,
  });
  return (
    <Button asChild size="lg" variant="outline">
      <a
        href={`https://www.pinterest.com/pin/create/button/?${params}`}
        target="_blank"
        rel="noopener nofollow"
        onClick={() => track("pinterest_save", { palette_slug: slug, palette_category: category })}
      >
        <Pin className="text-[#E60023]" /> Save to Pinterest
      </a>
    </Button>
  );
}
