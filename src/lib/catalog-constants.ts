/** 카탈로그 네비: 신상품 전용 탭 (DB 카테고리 아님, Product.isNewProduct 기준) */
export const NEW_PRODUCTS_NAV_KEY = "NEW_PRODUCTS";

export const NEW_PRODUCTS_LABEL = "NEW PRODUCTS";

/** DB Category 테이블에 등록하면 안 되는 이름 */
export const NEW_PRODUCTS_CATEGORY_NAME = "NEW PRODUCTS";

export function isNewProductsCategoryName(name: string): boolean {
  return name.trim().toUpperCase() === NEW_PRODUCTS_CATEGORY_NAME;
}

/** 관리자 카테고리 등록·수정용 (NEW PRODUCTS 제외, 한·영 혼용 이름 유지) */
export function normalizeCategoryName(input: string): string | null {
  const trimmed = input.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";
  if (isNewProductsCategoryName(trimmed)) return null;
  return trimmed;
}
