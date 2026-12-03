"use client";

import Image from "next/image";
import { useId, useRef } from "react";
import type { ImageAsset } from "@/types/content";

export function ArtworkInteriors({ images, label, previous, next }: {
  images: readonly ImageAsset[];
  label: string;
  previous: string;
  next: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const railId = useId();

  function move(direction: number) {
    const element = rail.current;
    const first = element?.firstElementChild;
    if (!element || !first) return;
    const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({ left: direction * (first.getBoundingClientRect().width + gap), behavior: reduced ? "instant" : "smooth" });
  }

  return (
    <section className="artwork-interiors" id="interior-gallery" aria-labelledby="interior-gallery-title">
      <div className="artwork-interiors__heading">
        <h2 id="interior-gallery-title">{label}</h2>
        {images.length > 1 && <div className="artwork-interiors__controls">
          <button type="button" aria-label={previous} aria-controls={railId} onClick={() => move(-1)}>←</button>
          <button type="button" aria-label={next} aria-controls={railId} onClick={() => move(1)}>→</button>
        </div>}
      </div>
      <div className="artwork-interiors__rail" id={railId}>
        {images.map((image, index) => (
          <div className="artwork-interiors__slide" key={`${image.src}-${index}`}>
            <Image src={image.src} alt={image.alt} fill sizes="(max-width: 767px) 90vw, 46vw" />
          </div>
        ))}
      </div>
    </section>
  );
}
