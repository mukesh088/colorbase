"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { track } from "@/lib/analytics";
import { ARTWORK_SIZES, ARTWORK_TEMPLATES, artworkSvg, type ArtworkTemplate } from "@/lib/inspiration/artwork";
import { downloadSvgAs } from "@/lib/inspiration/download";
import type { SceneId } from "@/lib/inspiration/scenes";

const selectClass = "border-input bg-background h-11 w-full rounded-[var(--radius-md)] border px-3 text-sm";

export function ArtworkDownloader({
  title,
  slug,
  category,
  scene,
  colors,
}: {
  title: string;
  slug: string;
  category: string;
  scene: SceneId;
  colors: { name: string; hex: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [template, setTemplate] = useState<ArtworkTemplate>("background");
  const [sizeId, setSizeId] = useState<string>("pinterest");
  const [labels, setLabels] = useState(true);
  const [busy, setBusy] = useState(false);
  const size = ARTWORK_SIZES.find((s) => s.id === sizeId) ?? ARTWORK_SIZES[0];
  // The printable chart is only useful with its codes.
  const showLabels = labels || template === "chart";

  const svg = useMemo(
    () => (open ? artworkSvg({ title, slug, scene, colors, template, width: size.width, height: size.height, labels: showLabels }) : ""),
    [open, title, slug, scene, colors, template, size, showLabels]
  );

  async function save(format: "png" | "svg") {
    setBusy(true);
    try {
      await downloadSvgAs(format, svg, `${slug}-${template}-${size.width}x${size.height}`, size.width, size.height);
      track(sizeId === "wallpaper" || sizeId === "desktop" ? "download_wallpaper" : "download_palette", {
        palette_slug: slug,
        palette_category: category,
        download_format: `${format}-${size.width}x${size.height}`,
      });
      toast.success(`${size.label} downloaded`);
    } catch {
      toast.error("This browser could not create the image. Try the SVG download.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="lg" variant="outline">
          <Download /> Download palette
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Download {title}</DialogTitle>
          <DialogDescription>Pick a design and size. The HEX codes match this page exactly.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-5 sm:grid-cols-[1fr_15rem]">
          <div className="bg-muted/50 flex items-center justify-center rounded-xl p-3">
            {svg && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
                alt={`Preview: ${title}, ${ARTWORK_TEMPLATES.find((t) => t.id === template)?.label}, ${size.width} by ${size.height} pixels`}
                className="max-h-[38dvh] w-auto max-w-full rounded-lg shadow-md sm:max-h-[56dvh]"
              />
            )}
          </div>
          <div className="space-y-4">
            <label className="block text-sm font-medium">
              Design
              <select className={`${selectClass} mt-1.5`} value={template} onChange={(e) => setTemplate(e.target.value as ArtworkTemplate)}>
                {ARTWORK_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Size
              <select className={`${selectClass} mt-1.5`} value={sizeId} onChange={(e) => setSizeId(e.target.value)}>
                {ARTWORK_SIZES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.width} × {s.height})
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-h-11 items-center gap-2.5 text-sm">
              <input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={showLabels} disabled={template === "chart"} onChange={(e) => setLabels(e.target.checked)} />
              Show title, names and codes
            </label>
            <div className="grid gap-2">
              <Button type="button" size="lg" disabled={busy} onClick={() => save("png")}>
                <Download /> {busy ? "Preparing…" : "Download PNG"}
              </Button>
              <Button type="button" size="lg" variant="outline" disabled={busy} onClick={() => save("svg")}>
                Download SVG
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
