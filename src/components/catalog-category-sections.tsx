"use client";

import { CatalogCategoryBannerCard } from "@/components/catalog-category-banner-card";
import { CatalogCategoryHeroBanner } from "@/components/catalog-category-hero-banner";
import {
  CatalogProductGrid,
  type CatalogGridProduct,
} from "@/components/catalog-product-grid";
import { BEST_SELLING_NAV_KEY, NEW_PRODUCTS_NAV_KEY } from "@/lib/catalog-constants";

type CatalogCategory = { id: string; name: string };

type CatalogCategorySectionsProps = {
  categories: CatalogCategory[];
  newProducts: CatalogGridProduct[];
  bestSellingProducts: CatalogGridProduct[];
  productsByCategory: Record<string, CatalogGridProduct[]>;
  productCountByCategory: Record<string, number>;
  onViewDetail: (productId: string) => void;
  onB2bInquiry: (product: {
    id: string;
    productName: string;
    brandName?: string;
  }) => void;
};

export function CatalogCategorySections({
  categories,
  newProducts,
  bestSellingProducts,
  productsByCategory,
  productCountByCategory,
  onViewDetail,
  onB2bInquiry,
}: CatalogCategorySectionsProps) {
  return (
    <div className="catalog-category-sections" aria-label="Catalog by category">
      <section
        id="catalog-section-new"
        className="catalog-category-block"
        aria-label="New products"
      >
        <CatalogCategoryHeroBanner
          categoryKey={NEW_PRODUCTS_NAV_KEY}
          productCount={newProducts.length}
        />
        <CatalogProductGrid
          products={newProducts}
          onViewDetail={onViewDetail}
          onB2bInquiry={onB2bInquiry}
        />
      </section>

      <section
        id="catalog-section-best"
        className="catalog-category-block"
        aria-label="Best selling in Korea"
      >
        <CatalogCategoryHeroBanner
          categoryKey={BEST_SELLING_NAV_KEY}
          productCount={bestSellingProducts.length}
        />
        <CatalogProductGrid
          products={bestSellingProducts}
          onViewDetail={onViewDetail}
          onB2bInquiry={onB2bInquiry}
        />
      </section>

      {categories.map((cat) => (
        <section
          key={cat.id}
          id={`catalog-section-${cat.id}`}
          className="catalog-category-block"
          aria-label={cat.name}
        >
          <div className="catalog-category-banner catalog-category-banner--stacked">
            <CatalogCategoryBannerCard
              categoryKey={cat.name}
              productCount={productCountByCategory[cat.name] ?? 0}
              titleId={`catalog-category-banner-${cat.id}`}
            />
          </div>
          <CatalogProductGrid
            products={productsByCategory[cat.name] ?? []}
            onViewDetail={onViewDetail}
            onB2bInquiry={onB2bInquiry}
          />
        </section>
      ))}
    </div>
  );
}
