import {
  BEST_SELLING_NAV_KEY,
  NEW_PRODUCTS_NAV_KEY,
} from "@/lib/catalog-constants";

export const CATEGORY_BANNER_IMAGE = "/images/catalog-category-hero.jpg";

const CATEGORY_BANNER_IMAGES: { prefix: string; src: string }[] = [
  { prefix: "BASIC", src: "/images/category-banners/basic.jpg" },
  { prefix: "SUNCARE", src: "/images/category-banners/suncare.jpg" },
  { prefix: "MASK", src: "/images/category-banners/mask.jpg" },
  { prefix: "CLEAN", src: "/images/category-banners/cleanger.jpg" },
  { prefix: "BEST", src: "/images/category-banners/best-selling.jpg" },
];

export type CategoryBannerMeta = {
  displayTitle: string;
  subtitle: string;
  showNewBadge: boolean;
  imageSrc: string;
};

const DEFAULT_SUBTITLE =
  "Premium Korean cosmetics selected for global wholesale and retail partners.";

const SUBTITLES: Record<string, string> = {
  BASIC:
    "Essential Korean skincare foundations — toners, essences, and daily care curated for wholesale partners.",
  SUNCARE:
    "Sun protection and after-sun care from trusted Korean brands — curated for Bangladesh and worldwide distribution.",
  MASK:
    "Sheet masks, sleeping masks, and intensive treatments sourced from Seoul for salons and retailers.",
  CLEAN:
    "Gentle cleansers and deep-clean formulas — the first step in an honest, authentic K-beauty routine.",
  BEST:
    "Our most requested wholesale lines — proven sellers with stable supply and transparent tiered pricing.",
  SKINCARE:
    "K-BD-NEXUS skincare for every skin type — authentic formulas direct from Seoul.",
  MAKEUP:
    "Professional-grade Korean makeup for salons, retailers, and discerning consumers.",
};

export function getCategoryBannerImage(categoryKey: string): string {
  if (categoryKey === NEW_PRODUCTS_NAV_KEY) return CATEGORY_BANNER_IMAGE;
  if (categoryKey === BEST_SELLING_NAV_KEY) {
    return (
      CATEGORY_BANNER_IMAGES.find(({ prefix }) => prefix === "BEST")?.src ??
      CATEGORY_BANNER_IMAGE
    );
  }

  const upper = categoryKey.toUpperCase();
  const match = CATEGORY_BANNER_IMAGES.find(({ prefix }) => upper.startsWith(prefix));
  return match?.src ?? CATEGORY_BANNER_IMAGE;
}

export function getCategoryBannerMeta(categoryKey: string): CategoryBannerMeta {
  if (categoryKey === NEW_PRODUCTS_NAV_KEY) {
    return {
      displayTitle: "NEW PRODUCTS",
      subtitle: "Fresh arrivals and latest launches from our Seoul sourcing network.",
      showNewBadge: true,
      imageSrc: CATEGORY_BANNER_IMAGE,
    };
  }

  if (categoryKey === BEST_SELLING_NAV_KEY) {
    return {
      displayTitle: "BEST SELLING IN KOREA",
      subtitle: SUBTITLES.BEST,
      showNewBadge: false,
      imageSrc: getCategoryBannerImage(categoryKey),
    };
  }

  const normalized = categoryKey.replace(/_/g, " ");
  const upper = categoryKey.toUpperCase();
  const subtitle =
    Object.entries(SUBTITLES).find(([key]) => upper.startsWith(key))?.[1] ??
    DEFAULT_SUBTITLE;

  return {
    displayTitle: normalized,
    subtitle,
    showNewBadge: false,
    imageSrc: getCategoryBannerImage(categoryKey),
  };
}
