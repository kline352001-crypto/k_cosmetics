import { REGULAR_CATEGORY_ORDER } from "@/lib/catalog-constants";

/** DB에 있으면 안 되는 가상·큐레이션 카테고리명 */
const VIRTUAL_CATEGORY_NAMES = new Set([
  "NEW PRODUCTS",
  "BEST SELLING",
  "BEST SELLING IN KOREA",
]);

/** 카테고리명 → 정규 키 (BASIC / SUNCARE / MASK / CLEANSER) */
export function getCategoryCanonicalKey(name: string): string {
  const upper = name.trim().toUpperCase();
  if (upper.startsWith("BASIC")) return "BASIC";
  if (upper.startsWith("SUN")) return "SUNCARE";
  if (upper.startsWith("MASK")) return "MASK";
  if (upper.startsWith("CLEAN") || upper.startsWith("CLEANG")) return "CLEANSER";
  return upper;
}

export function isVirtualCatalogCategoryName(name: string): boolean {
  const upper = name.trim().toUpperCase();
  if (VIRTUAL_CATEGORY_NAMES.has(upper)) return true;
  if (upper.includes("BEST SELLING")) return true;
  return false;
}

type CategoryRow = { id: string; name: string; sortOrder?: number };

/** 포털·네비용: 정규 카테고리만, 중복(한·영 혼용) 제거 */
export function dedupeCategoriesForCatalog<T extends CategoryRow>(rows: T[]): T[] {
  const filtered = rows.filter((r) => !isVirtualCatalogCategoryName(r.name));
  const byKey = new Map<string, T>();

  for (const cat of filtered) {
    const key = getCategoryCanonicalKey(cat.name);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, cat);
      continue;
    }
    const catIsCanonical = (REGULAR_CATEGORY_ORDER as readonly string[]).includes(
      cat.name
    );
    const existingIsCanonical = (REGULAR_CATEGORY_ORDER as readonly string[]).includes(
      existing.name
    );
    if (catIsCanonical && !existingIsCanonical) {
      byKey.set(key, cat);
    }
  }

  const ordered: T[] = [];
  for (const name of REGULAR_CATEGORY_ORDER) {
    const row = byKey.get(name);
    if (row) ordered.push(row);
  }
  for (const [key, row] of byKey) {
    if (!(REGULAR_CATEGORY_ORDER as readonly string[]).includes(key)) {
      ordered.push(row);
    }
  }
  return ordered;
}

/** 상품이 속한 카테고리명이 정규 카테고리 행과 일치하는지 */
export function productMatchesCategory(
  productCategoryName: string | undefined,
  catalogCategoryName: string
): boolean {
  if (!productCategoryName) return false;
  return (
    getCategoryCanonicalKey(productCategoryName) ===
    getCategoryCanonicalKey(catalogCategoryName)
  );
}
