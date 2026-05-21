"use client";

import { CatalogCategoryBannerCard } from "@/components/catalog-category-banner-card";

type CatalogCategoryHeroBannerProps = {
  categoryKey: string;
  productCount: number;
};

export function CatalogCategoryHeroBanner({
  categoryKey,
  productCount,
}: CatalogCategoryHeroBannerProps) {
  return (
    <section className="catalog-category-banner" aria-labelledby="catalog-category-banner-title">
      <CatalogCategoryBannerCard
        categoryKey={categoryKey}
        productCount={productCount}
        titleId="catalog-category-banner-title"
        priorityImage
      />
    </section>
  );
}
