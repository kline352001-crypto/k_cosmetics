"use client";

import Image from "next/image";
import { parseDescriptionToBlocks } from "@/lib/product-detail-content";

type ProductDetailLongContentProps = {
  description: string | null | undefined;
  images: string[];
};

export function ProductDetailLongContent({
  description,
  images,
}: ProductDetailLongContentProps) {
  const blocks = parseDescriptionToBlocks(description);
  const blockImageUrls = new Set(
    blocks.filter((b) => b.type === "image").map((b) => b.url)
  );
  const galleryImages = images
    .filter((u) => u?.trim())
    .filter((u) => !blockImageUrls.has(u));
  const hasBlocks = blocks.length > 0;
  const hasGallery = galleryImages.length > 0;

  if (!hasBlocks && !hasGallery) return null;

  return (
    <section
      className="product-page__long-scroll"
      aria-label="Product detail images and description"
    >
      {hasBlocks ? (
        <div className="product-page__long-blocks">
          {blocks.map((block, i) =>
            block.type === "paragraph" ? (
              <p key={`p-${i}`} className="product-page__long-paragraph">
                {block.text}
              </p>
            ) : (
              <figure key={`img-${block.url}`} className="product-page__detail-image-strip">
                <Image
                  src={block.url}
                  alt=""
                  width={1200}
                  height={1600}
                  className="product-page__detail-image-img"
                  unoptimized={block.url.startsWith("http")}
                  sizes="(max-width: 1280px) 100vw, 900px"
                />
              </figure>
            )
          )}
        </div>
      ) : null}

      {hasGallery ? (
        <div className="product-page__long-gallery">
          {galleryImages.map((src) => (
            <figure key={src} className="product-page__detail-image-strip">
              <Image
                src={src}
                alt=""
                width={1200}
                height={1600}
                className="product-page__detail-image-img"
                unoptimized={src.startsWith("http")}
                sizes="(max-width: 1280px) 100vw, 900px"
              />
            </figure>
          ))}
        </div>
      ) : null}
    </section>
  );
}
