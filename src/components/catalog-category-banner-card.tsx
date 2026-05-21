"use client";

import Image from "next/image";
import { getCategoryBannerMeta } from "@/lib/category-banner-content";

type CatalogCategoryBannerCardProps = {
  categoryKey: string;
  productCount: number;
  titleId?: string;
  priorityImage?: boolean;
  onActivate?: () => void;
};

export function CatalogCategoryBannerCard({
  categoryKey,
  productCount,
  titleId,
  priorityImage = false,
  onActivate,
}: CatalogCategoryBannerCardProps) {
  const { displayTitle, subtitle, showNewBadge, imageSrc } =
    getCategoryBannerMeta(categoryKey);

  const surface = (
    <div className="catalog-category-banner__surface">
      <div className="catalog-category-banner__copy">
        {showNewBadge ? (
          <span className="catalog-category-banner__badge">NEW</span>
        ) : null}
        <h2
          id={titleId}
          className="catalog-category-banner__title"
        >
          {displayTitle}
        </h2>
        <p className="catalog-category-banner__subtitle">{subtitle}</p>
        <p className="catalog-category-banner__count">
          Showing {productCount} premium product{productCount === 1 ? "" : "s"} selected for
          you.
        </p>
      </div>
      <div className="catalog-category-banner__visual" aria-hidden>
        <div className="catalog-category-banner__visual-frame">
          <Image
            src={imageSrc}
            alt=""
            fill
            className="catalog-category-banner__img"
            sizes="(max-width: 900px) 100vw, 520px"
            priority={priorityImage}
          />
        </div>
      </div>
    </div>
  );

  if (onActivate) {
    return (
      <button
        type="button"
        className="catalog-category-banner__surface-btn"
        onClick={onActivate}
        aria-label={`View ${displayTitle} catalog`}
      >
        {surface}
      </button>
    );
  }

  return surface;
}
