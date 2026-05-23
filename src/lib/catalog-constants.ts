/** 카탈로그 네비: 신상품 전용 탭 (DB 카테고리 아님, Product.isNewProduct 기준) */
export const NEW_PRODUCTS_NAV_KEY = "NEW_PRODUCTS";

export const NEW_PRODUCTS_LABEL = "NEW PRODUCTS";

/** 카탈로그 네비: 한국 베스트셀러 큐레이션 (DB 카테고리 아님) */
export const BEST_SELLING_NAV_KEY = "BEST_SELLING_KOREA";

export const BEST_SELLING_LABEL = "BEST SELLING IN KOREA";

/** DB Category 테이블에 등록하면 안 되는 이름 */
export const NEW_PRODUCTS_CATEGORY_NAME = "NEW PRODUCTS";

/** 정규 카테고리 기본 표시 순서 (Studio sort_order 미설정 시 참고) */
export const REGULAR_CATEGORY_ORDER = [
  "BASIC",
  "SUNCARE",
  "MASK",
  "CLEANSER",
] as const;

export function isNewProductsCategoryName(name: string): boolean {
  return name.trim().toUpperCase() === NEW_PRODUCTS_CATEGORY_NAME;
}

/** 관리자 카테고리 등록·수정용 (NEW PRODUCTS 제외, 한·영 혼용 이름 유지) */
export function isBestSellingCategoryName(name: string): boolean {
  const upper = name.trim().toUpperCase();
  return upper === "BEST SELLING" || upper.includes("BEST SELLING");
}

export function normalizeCategoryName(input: string): string | null {
  const trimmed = input.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";
  if (isNewProductsCategoryName(trimmed)) return null;
  if (isBestSellingCategoryName(trimmed)) return null;
  return trimmed;
}
