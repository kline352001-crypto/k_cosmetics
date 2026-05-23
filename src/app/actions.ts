'use server';

import { prisma } from '@/lib/prisma';
import {
  buildPdfUrl,
  DEFAULT_FEE_TERMS,
  DEFAULT_TRADE_TERMS,
  defaultValidUntil,
  generateInvoiceNumber,
} from '@/lib/trade-constants';
import { resolveTradeProductId } from '@/lib/coxir-trade-catalog';
import type { AdminProductRecord, B2BQuoteRecord } from '@/lib/b2b-types';
import type {
  AdminMemberDetail,
  AdminMemberRecord,
  RetailMemberSignupInput,
} from '@/lib/member-types';
import { hashMemberPassword, normalizeWhatsApp, verifyMemberPassword } from '@/lib/member-auth';
import { validateMemberPassword } from '@/lib/password-policy';
import {
  BD_COUNTRY,
  BD_PHONE_CODE,
  isBangladeshCountry,
  isValidBdMobile,
  sanitizeBdLocalPhone,
} from '@/lib/bangladesh-member-config';
import { SIGNUP_ERRORS } from '@/lib/member-form-messages';
import { validateLegalConsents } from '@/lib/legal-consent';
import {
  isBestSellingCategoryName,
  isNewProductsCategoryName,
  NEW_PRODUCTS_CATEGORY_NAME,
  normalizeCategoryName,
} from '@/lib/catalog-constants';
import { dedupeCategoriesForCatalog } from '@/lib/category-canonical';
import { parseImageUrlList } from '@/lib/product-detail-content';

function excludeVirtualCatalogCategories<T extends { name: string }>(
  rows: T[]
): T[] {
  return dedupeCategoriesForCatalog(
    rows.filter(
      (r) =>
        r.name !== NEW_PRODUCTS_CATEGORY_NAME && !isBestSellingCategoryName(r.name)
    )
  );
}

function serializeQuote(q: {
  id: string;
  title: string;
  content: string;
  status: string;
  productName: string | null;
  brandName: string | null;
  tradeProductId: string | null;
  capacity: string | null;
  requestedQuantity: number | null;
  buyerWhatsApp: string | null;
  requirements: string | null;
  approvedPrice: { toNumber?: () => number } | number | null;
  tradeTerms: string | null;
  feeTerms: string | null;
  adminMemo: string | null;
  invoiceNumber: string | null;
  pdfUrl: string | null;
  validUntil: Date | null;
  approvedAt: Date | null;
  shippingStatus: string;
  logisticsNote: string | null;
  createdAt: Date;
}): B2BQuoteRecord {
  return {
    id: q.id,
    title: q.title,
    content: q.content,
    status: q.status,
    productName: q.productName,
    brandName: q.brandName,
    tradeProductId: q.tradeProductId,
    capacity: q.capacity,
    requestedQuantity: q.requestedQuantity,
    buyerWhatsApp: q.buyerWhatsApp,
    requirements: q.requirements,
    approvedPrice:
      q.approvedPrice != null
        ? typeof q.approvedPrice === 'object' && 'toNumber' in q.approvedPrice
          ? Number(q.approvedPrice)
          : Number(q.approvedPrice)
        : null,
    tradeTerms: q.tradeTerms,
    feeTerms: q.feeTerms,
    adminMemo: q.adminMemo,
    invoiceNumber: q.invoiceNumber,
    pdfUrl: q.pdfUrl,
    validUntil: q.validUntil?.toISOString() ?? null,
    approvedAt: q.approvedAt?.toISOString() ?? null,
    shippingStatus: q.shippingStatus as B2BQuoteRecord['shippingStatus'],
    logisticsNote: q.logisticsNote,
    createdAt: q.createdAt.toISOString(),
  };
}

export async function getCategories() {
  try {
    let rows = await prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
    const list = Array.isArray(rows) ? rows : [];
    return excludeVirtualCatalogCategories(list);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('sortOrder')) {
      try {
        const rows = await prisma.category.findMany({ orderBy: { id: 'asc' } });
        const list = Array.isArray(rows) ? rows : [];
        console.warn(
          '⚠️ Prisma Client가 sortOrder를 아직 반영하지 않습니다. Studio 종료 후 `npx prisma generate` 실행해 주세요.'
        );
        return excludeVirtualCatalogCategories(list);
      } catch (fallbackError) {
        console.error('❌ 카테고리 로딩 실패 (fallback):', fallbackError);
        return [];
      }
    }
    console.error('❌ 카테고리 로딩 실패:', error);
    return [];
  }
}

export type CategoryMutationResult =
  | { success: true; id: string; name: string }
  | { success: false; error: string };

export async function createCategory(data: {
  name: string;
}): Promise<CategoryMutationResult> {
  try {
    const name = normalizeCategoryName(data.name);
    if (!name) {
      if (isNewProductsCategoryName(data.name)) {
        return {
          success: false,
          error:
            '「NEW PRODUCTS」는 카테고리가 아닙니다. 상품 등록 폼에서 「NEW PRODUCTS 노출」 체크를 사용해 주세요.',
        };
      }
      if (isBestSellingCategoryName(data.name)) {
        return {
          success: false,
          error:
            '「BEST SELLING」은 카테고리가 아닙니다. 상품 등록 폼에서 BEST SELLING 체크를 사용해 주세요.',
        };
      }
      return { success: false, error: '카테고리명을 입력해 주세요.' };
    }

    const existing = await prisma.category.findUnique({ where: { name } });
    if (existing) {
      return { success: false, error: `이미 등록된 카테고리입니다: ${name}` };
    }

    let created;
    try {
      const { _max } = await prisma.category.aggregate({ _max: { sortOrder: true } });
      const sortOrder = (_max.sortOrder ?? 0) + 1;
      created = await prisma.category.create({ data: { name, sortOrder } });
    } catch (inner) {
      const innerMsg = inner instanceof Error ? inner.message : String(inner);
      if (!innerMsg.includes('sortOrder')) throw inner;
      created = await prisma.category.create({ data: { name } });
    }
    return { success: true, id: created.id, name: created.name };
  } catch (error) {
    console.error('❌ 카테고리 등록 실패:', error);
    const message = error instanceof Error ? error.message : '';
    if (message.includes('Unique constraint')) {
      return { success: false, error: `이미 등록된 카테고리 이름입니다: ${name}` };
    }
    return {
      success: false,
      error: `카테고리 등록 실패: ${message || 'DB 연결 또는 Prisma Client 동기화를 확인해 주세요.'}`,
    };
  }
}

export async function updateCategory(data: {
  id: string;
  name: string;
}): Promise<CategoryMutationResult> {
  try {
    const name = normalizeCategoryName(data.name);
    if (!name) {
      if (isNewProductsCategoryName(data.name)) {
        return {
          success: false,
          error:
            '「NEW PRODUCTS」는 카테고리가 아닙니다. 상품 등록 폼에서 「NEW PRODUCTS 노출」 체크를 사용해 주세요.',
        };
      }
      if (isBestSellingCategoryName(data.name)) {
        return {
          success: false,
          error:
            '「BEST SELLING」은 카테고리가 아닙니다. 상품 등록 폼에서 BEST SELLING 체크를 사용해 주세요.',
        };
      }
      return { success: false, error: '카테고리명을 입력해 주세요.' };
    }

    const existing = await prisma.category.findUnique({ where: { id: data.id } });
    if (!existing) {
      return { success: false, error: '카테고리를 찾을 수 없습니다.' };
    }

    const duplicate = await prisma.category.findFirst({
      where: { name, NOT: { id: data.id } },
    });
    if (duplicate) {
      return { success: false, error: `이미 사용 중인 카테고리명입니다: ${name}` };
    }

    const updated = await prisma.category.update({
      where: { id: data.id },
      data: { name },
    });
    return { success: true, id: updated.id, name: updated.name };
  } catch (error) {
    console.error('❌ 카테고리 수정 실패:', error);
    const message = error instanceof Error ? error.message : '';
    if (message.includes('Unique constraint')) {
      return { success: false, error: '이미 등록된 카테고리 이름입니다.' };
    }
    return {
      success: false,
      error: `카테고리 수정 실패: ${message || 'DB 오류'}`,
    };
  }
}

export async function deleteCategory(id: string): Promise<CategoryMutationResult> {
  try {
    if (!id.trim()) {
      return { success: false, error: '삭제할 카테고리를 선택해 주세요.' };
    }

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return { success: false, error: '카테고리를 찾을 수 없습니다.' };
    }

    const productCount = await prisma.product.count({ where: { categoryId: id } });
    if (productCount > 0) {
      return {
        success: false,
        error: `이 카테고리에 연결된 상품이 ${productCount}개 있어 삭제할 수 없습니다.`,
      };
    }

    await prisma.category.delete({ where: { id } });
    return { success: true, id, name: existing.name };
  } catch (error) {
    console.error('❌ 카테고리 삭제 실패:', error);
    const message = error instanceof Error ? error.message : '';
    return {
      success: false,
      error: `카테고리 삭제 실패: ${message || 'DB 오류'}`,
    };
  }
}

export type BrandMutationResult =
  | { success: true; id: string; name: string }
  | { success: false; error: string };

export async function createBrand(data: { name: string }): Promise<BrandMutationResult> {
  try {
    const name = data.name.trim().toUpperCase();
    if (!name) {
      return { success: false, error: '브랜드명을 입력해 주세요.' };
    }

    const existing = await prisma.brand.findUnique({ where: { name } });
    if (existing) {
      return { success: false, error: `이미 등록된 브랜드입니다: ${name}` };
    }

    const created = await prisma.brand.create({ data: { name } });
    return { success: true, id: created.id, name: created.name };
  } catch (error) {
    console.error('❌ 브랜드 등록 실패:', error);
    return { success: false, error: '브랜드 등록 중 오류가 발생했습니다.' };
  }
}

export async function getAllProducts() {
  try {
    const rawProducts = await prisma.product.findMany({
      include: { Brand: true, Category: true },
    });

    return Array.isArray(rawProducts)
      ? rawProducts.map((p) => serializeProductForClient(p))
      : [];
  } catch (error) {
    console.error('❌ 모든 상품 로딩 실패:', error);
    return [];
  }
}

export async function getProductById(id: string) {
  try {
    const p = await prisma.product.findUnique({
      where: { id },
      include: { Brand: true, Category: true },
    });
    if (!p) return null;
    return serializeProductForClient(p);
  } catch (error) {
    console.error('❌ 상품 상세 로딩 실패:', error);
    return null;
  }
}

export async function getPremiumProduct() {
  try {
    const p = await prisma.product.findFirst({
      include: { Brand: true, Category: true },
    });
    if (!p) return null;
    return {
      ...p,
      price: p.price ? Number(p.price) : 0,
      discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
      wholesalePrice: p.wholesalePrice ? Number(p.wholesalePrice) : null,
      rating: p.rating ? Number(p.rating) : 0,
    };
  } catch (error) {
    console.error('❌ DB 조회 치명적 오류 발생:', error);
    return null;
  }
}

const B2B_GUEST_EMAIL = 'b2b-inquiry@k-beauty-premium.local';

export type SubmitB2BQuoteResult =
  | { success: true }
  | { success: false; error: string };

export async function submitB2BQuoteRequest(data: {
  productId: string;
  productName: string;
  brandName?: string;
  quantity: number;
  contact: string;
  requirements?: string;
}): Promise<SubmitB2BQuoteResult> {
  try {
    const guestUser = await prisma.user.upsert({
      where: { email: B2B_GUEST_EMAIL },
      update: {},
      create: {
        email: B2B_GUEST_EMAIL,
        name: 'B2B Portal Guest',
        role: 'BUSINESS',
        businessStatus: 'PENDING',
      },
    });

    const dbProduct = await prisma.product.findUnique({
      where: { id: data.productId },
      select: { barcode: true, capacity: true },
    });

    const trade = resolveTradeProductId(
      data.productName,
      dbProduct?.barcode
    );

    const content = [
      `Trade Product ID (Barcode/EAN): ${trade?.productId ?? 'TBD'}`,
      `Product: ${data.productName}`,
      `Brand: ${data.brandName ?? 'N/A'}`,
      `Requested Quantity: ${data.quantity} units`,
      `Buyer WhatsApp/Phone: ${data.contact}`,
      `Additional Requirements: ${data.requirements?.trim() || '(none)'}`,
    ].join('\n');

    await prisma.quoteRequest.create({
      data: {
        userId: guestUser.id,
        productId: data.productId,
        tradeProductId: trade?.productId ?? null,
        productName: data.productName,
        brandName: data.brandName ?? null,
        capacity: trade?.capacity ?? dbProduct?.capacity ?? null,
        requestedQuantity: data.quantity,
        buyerWhatsApp: data.contact.trim(),
        requirements: data.requirements?.trim() || null,
        title: `[B2B Bulk Inquiry] ${data.productName}`,
        content,
        status: 'PENDING',
      },
    });

    return { success: true };
  } catch (error) {
    console.error('❌ B2B 견적 문의 저장 실패:', error);
    return {
      success: false,
      error: '문의 접수 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    };
  }
}

export async function getPendingQuoteRequests(): Promise<B2BQuoteRecord[]> {
  try {
    const rows = await prisma.quoteRequest.findMany({
      where: { status: { in: ['PENDING', 'REVIEWING'] } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(serializeQuote);
  } catch (error) {
    console.error('❌ Pending quotes 로딩 실패:', error);
    return [];
  }
}

export async function getApprovedQuoteRequests(): Promise<B2BQuoteRecord[]> {
  try {
    const rows = await prisma.quoteRequest.findMany({
      where: { status: 'RESPONDED', invoiceNumber: { not: null } },
      orderBy: { approvedAt: 'desc' },
    });
    return rows.map(serializeQuote);
  } catch (error) {
    console.error('❌ Approved quotes 로딩 실패:', error);
    return [];
  }
}

export type ApproveB2BQuoteResult =
  | { success: true; invoiceNumber: string; pdfUrl: string }
  | { success: false; error: string };

export async function approveB2BQuoteRequest(data: {
  quoteId: string;
  approvedPrice: number;
  tradeTerms: string;
  feeTerms: string;
  adminMemo: string;
}): Promise<ApproveB2BQuoteResult> {
  try {
    const existing = await prisma.quoteRequest.findUnique({
      where: { id: data.quoteId },
    });
    if (!existing) {
      return { success: false, error: '견적 건을 찾을 수 없습니다.' };
    }

    const invoiceNumber = generateInvoiceNumber();
    const pdfUrl = buildPdfUrl(invoiceNumber);
    const validUntil = defaultValidUntil();
    const now = new Date();

    const updated = await prisma.quoteRequest.update({
      where: { id: data.quoteId },
      data: {
        status: 'RESPONDED',
        approvedPrice: data.approvedPrice,
        tradeTerms: data.tradeTerms.trim() || DEFAULT_TRADE_TERMS,
        feeTerms: data.feeTerms.trim() || DEFAULT_FEE_TERMS,
        adminMemo: data.adminMemo.trim() || null,
        invoiceNumber,
        pdfUrl,
        validUntil,
        approvedAt: now,
        shippingStatus: 'PROCESSING',
      },
    });

    console.log(
      `[Internal] Proforma Invoice issued: ${invoiceNumber} · ${updated.productName ?? 'N/A'}`
    );

    return { success: true, invoiceNumber, pdfUrl };
  } catch (error) {
    console.error('❌ B2B 견적 승인/인보이스 발행 실패:', error);
    return {
      success: false,
      error: '인보이스 발행 중 오류가 발생했습니다.',
    };
  }
}

// ── Product CRUD (관리자) ──

export async function getBrands() {
  try {
    const rows = await prisma.brand.findMany({ orderBy: { name: 'asc' } });
    return Array.isArray(rows) ? rows : [];
  } catch (error) {
    console.error('❌ 브랜드 로딩 실패:', error);
    return [];
  }
}

export async function getAdminProducts(): Promise<AdminProductRecord[]> {
  try {
    const rows = await prisma.product.findMany({
      include: { Brand: true, Category: true },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map((p) => {
      const serialized = serializeProductForClient(p);
      return {
        id: serialized.id,
        productName: serialized.productName,
        price: serialized.price,
        stock: serialized.stock,
        barcode: serialized.barcode,
        capacity: serialized.capacity,
        weightGrams: serialized.weightGrams,
        description: serialized.description,
        brandId: serialized.brandId,
        categoryId: serialized.categoryId,
        brandName: p.Brand.name,
        categoryName: p.Category.name,
        isNewProduct: serialized.isNewProduct,
        isBestSellingInKorea: serialized.isBestSellingInKorea,
        msrpKrwToBdt: serialized.msrpKrwToBdt,
        currentPriceBdt: serialized.currentPriceBdt,
        discountRate: serialized.discountRate,
        intlShippingFee: serialized.intlShippingFee,
        customsDuty: serialized.customsDuty,
        localDeliveryFee: serialized.localDeliveryFee,
        images: serialized.images ?? [],
      };
    });
  } catch (error) {
    console.error('❌ 관리자 상품 로딩 실패:', error);
    return [];
  }
}

export type ProductMutationResult =
  | { success: true; id: string }
  | { success: false; error: string };

function parseWeightGrams(value: number | undefined | null): number | null {
  if (value == null || Number.isNaN(value)) return null;
  const grams = Math.round(value);
  if (grams <= 0) return null;
  return grams;
}

function toDecimalNumber(value: unknown): number | null {
  if (value == null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function serializeProductForClient(p: {
  id: string;
  productName: string;
  brandId: string;
  categoryId: string;
  price: unknown;
  discountPrice?: unknown;
  wholesalePrice?: unknown;
  msrpKrwToBdt?: unknown;
  currentPriceBdt?: unknown;
  discountRate?: unknown;
  intlShippingFee?: unknown;
  customsDuty?: unknown;
  localDeliveryFee?: unknown;
  barcode: string | null;
  capacity: string | null;
  weightGrams: number | null;
  description: string | null;
  rating?: unknown;
  stock: number;
  isNewProduct: boolean;
  isBestSellingInKorea?: boolean;
  images: string[];
  createdAt?: Date;
  updatedAt?: Date;
  Brand?: { name: string };
  Category?: { name: string };
}) {
  return {
    ...p,
    price: toDecimalNumber(p.price) ?? 0,
    discountPrice: toDecimalNumber(p.discountPrice),
    wholesalePrice: toDecimalNumber(p.wholesalePrice),
    rating: toDecimalNumber(p.rating) ?? 0,
    msrpKrwToBdt: toDecimalNumber(p.msrpKrwToBdt),
    currentPriceBdt: toDecimalNumber(p.currentPriceBdt),
    discountRate: toDecimalNumber(p.discountRate),
    intlShippingFee: toDecimalNumber(p.intlShippingFee),
    customsDuty: toDecimalNumber(p.customsDuty),
    localDeliveryFee: toDecimalNumber(p.localDeliveryFee),
  };
}

type BdtPricingInput = {
  msrpKrwToBdt: number;
  currentPriceBdt: number;
  discountRate?: number;
  intlShippingFee?: number;
  customsDuty?: number;
  localDeliveryFee?: number;
};

function parseBdtPricing(
  data: BdtPricingInput
): { ok: true; value: BdtPricingInput } | { ok: false; error: string } {
  const msrp = toDecimalNumber(data.msrpKrwToBdt);
  const current = toDecimalNumber(data.currentPriceBdt);
  if (msrp == null || msrp <= 0) {
    return { ok: false, error: 'MSRP 병행 타카(৳)를 입력해 주세요.' };
  }
  if (current == null || current <= 0) {
    return { ok: false, error: '물품가격 (타카)를 입력해 주세요.' };
  }
  if (current > msrp) {
    return { ok: false, error: '물품가격은 MSRP(타카) 이하여야 합니다.' };
  }

  const discountRate = toDecimalNumber(data.discountRate);
  const intl = toDecimalNumber(data.intlShippingFee) ?? 0;
  const customs = toDecimalNumber(data.customsDuty) ?? 0;
  const local = toDecimalNumber(data.localDeliveryFee) ?? 0;

  if (intl < 0 || customs < 0 || local < 0) {
    return { ok: false, error: '배송·관세·현지 배송비는 0 이상이어야 합니다.' };
  }

  return {
    ok: true,
    value: {
      msrpKrwToBdt: msrp,
      currentPriceBdt: current,
      discountRate: discountRate != null && discountRate >= 0 ? discountRate : undefined,
      intlShippingFee: intl,
      customsDuty: customs,
      localDeliveryFee: local,
    },
  };
}

export async function createProduct(data: {
  productName: string;
  brandId: string;
  categoryId: string;
  price: number;
  stock?: number;
  barcode?: string;
  capacity?: string;
  weightGrams?: number;
  description?: string;
  imageUrls?: string;
  isNewProduct?: boolean;
  isBestSellingInKorea?: boolean;
  msrpKrwToBdt: number;
  currentPriceBdt: number;
  discountRate?: number;
  intlShippingFee?: number;
  customsDuty?: number;
  localDeliveryFee?: number;
}): Promise<ProductMutationResult> {
  try {
    if (!data.productName.trim()) {
      return { success: false, error: '상품명을 입력해 주세요.' };
    }
    if (!data.price || data.price <= 0) {
      return { success: false, error: '소비자 가격을 입력해 주세요.' };
    }
    const weightGrams = parseWeightGrams(data.weightGrams);
    if (weightGrams == null) {
      return { success: false, error: '무게(g)를 1g 이상의 숫자로 입력해 주세요.' };
    }

    const bdt = parseBdtPricing(data);
    if (!bdt.ok) return { success: false, error: bdt.error };

    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category || category.name === NEW_PRODUCTS_CATEGORY_NAME) {
      return {
        success: false,
        error: '유효한 카테고리(BASIC, SUNCARE, MASK, CLEANSER 등)를 선택해 주세요.',
      };
    }

    const productImages = parseImageUrlList(data.imageUrls ?? '');

    const created = await prisma.product.create({
      data: {
        productName: data.productName.trim(),
        brandId: data.brandId,
        categoryId: data.categoryId,
        price: data.price,
        stock: data.stock ?? 0,
        barcode: data.barcode?.trim() || null,
        capacity: data.capacity?.trim() || null,
        weightGrams,
        description: data.description?.trim() || null,
        isNewProduct: Boolean(data.isNewProduct),
        isBestSellingInKorea: Boolean(data.isBestSellingInKorea),
        msrpKrwToBdt: bdt.value.msrpKrwToBdt,
        currentPriceBdt: bdt.value.currentPriceBdt,
        discountRate: bdt.value.discountRate ?? null,
        intlShippingFee: bdt.value.intlShippingFee ?? 0,
        customsDuty: bdt.value.customsDuty ?? 0,
        localDeliveryFee: bdt.value.localDeliveryFee ?? 0,
        images: productImages,
      },
    });
    return { success: true, id: created.id };
  } catch (error) {
    console.error('❌ 상품 등록 실패:', error);
    return { success: false, error: '상품 등록 중 오류가 발생했습니다.' };
  }
}

export async function updateProduct(data: {
  id: string;
  productName: string;
  brandId: string;
  categoryId: string;
  price: number;
  stock?: number;
  barcode?: string;
  capacity?: string;
  weightGrams?: number;
  description?: string;
  imageUrls?: string;
  isNewProduct?: boolean;
  isBestSellingInKorea?: boolean;
  msrpKrwToBdt: number;
  currentPriceBdt: number;
  discountRate?: number;
  intlShippingFee?: number;
  customsDuty?: number;
  localDeliveryFee?: number;
}): Promise<ProductMutationResult> {
  try {
    if (!data.productName.trim()) {
      return { success: false, error: '상품명을 입력해 주세요.' };
    }
    if (!data.price || data.price <= 0) {
      return { success: false, error: '소비자 가격을 입력해 주세요.' };
    }
    const weightGrams = parseWeightGrams(data.weightGrams);
    if (weightGrams == null) {
      return { success: false, error: '무게(g)를 1g 이상의 숫자로 입력해 주세요.' };
    }

    const bdt = parseBdtPricing(data);
    if (!bdt.ok) return { success: false, error: bdt.error };

    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category || category.name === NEW_PRODUCTS_CATEGORY_NAME) {
      return {
        success: false,
        error: '유효한 카테고리(BASIC, SUNCARE, MASK, CLEANSER 등)를 선택해 주세요.',
      };
    }

    const productImages = parseImageUrlList(data.imageUrls ?? '');

    await prisma.product.update({
      where: { id: data.id },
      data: {
        productName: data.productName.trim(),
        brandId: data.brandId,
        categoryId: data.categoryId,
        price: data.price,
        stock: data.stock ?? 0,
        barcode: data.barcode?.trim() || null,
        capacity: data.capacity?.trim() || null,
        weightGrams,
        description: data.description?.trim() || null,
        isNewProduct: Boolean(data.isNewProduct),
        isBestSellingInKorea: Boolean(data.isBestSellingInKorea),
        msrpKrwToBdt: bdt.value.msrpKrwToBdt,
        currentPriceBdt: bdt.value.currentPriceBdt,
        discountRate: bdt.value.discountRate ?? null,
        intlShippingFee: bdt.value.intlShippingFee ?? 0,
        customsDuty: bdt.value.customsDuty ?? 0,
        localDeliveryFee: bdt.value.localDeliveryFee ?? 0,
        images: productImages,
      },
    });
    return { success: true, id: data.id };
  } catch (error) {
    console.error('❌ 상품 수정 실패:', error);
    return { success: false, error: '상품 수정 중 오류가 발생했습니다.' };
  }
}

export async function deleteProduct(id: string): Promise<ProductMutationResult> {
  try {
    await prisma.product.delete({ where: { id } });
    return { success: true, id };
  } catch (error) {
    console.error('❌ 상품 삭제 실패:', error);
    return { success: false, error: '상품 삭제 중 오류가 발생했습니다. 연결된 주문/문의가 있는지 확인해 주세요.' };
  }
}

// ── 수동 배송 추적 ──

export async function getShippableQuotes(): Promise<B2BQuoteRecord[]> {
  try {
    const rows = await prisma.quoteRequest.findMany({
      where: { status: 'RESPONDED', invoiceNumber: { not: null } },
      orderBy: { approvedAt: 'desc' },
    });
    return rows.map(serializeQuote);
  } catch (error) {
    console.error('❌ 배송 대상 견적 로딩 실패:', error);
    return [];
  }
}

export type UpdateShippingResult =
  | { success: true }
  | { success: false; error: string };

export async function updateQuoteShippingStatus(data: {
  quoteId: string;
  shippingStatus: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';
  logisticsNote?: string;
}): Promise<UpdateShippingResult> {
  try {
    const existing = await prisma.quoteRequest.findUnique({
      where: { id: data.quoteId },
    });
    if (!existing || existing.status !== 'RESPONDED') {
      return { success: false, error: '승인된 견적 건만 배송 상태를 변경할 수 있습니다.' };
    }

    await prisma.quoteRequest.update({
      where: { id: data.quoteId },
      data: {
        shippingStatus: data.shippingStatus,
        logisticsNote: data.logisticsNote?.trim() || null,
      },
    });
    return { success: true };
  } catch (error) {
    console.error('❌ 배송 상태 저장 실패:', error);
    return { success: false, error: '배송 상태 저장 중 오류가 발생했습니다.' };
  }
}

// ── Retail member signup / login (WhatsApp 연동 준비) ──

const GUEST_MEMBER_EMAIL = 'guest@k-bd-nexus.local';

function parseOptionalDate(y: string, m: string, d: string): Date | null {
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  if (!year || !month || !day) return null;
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

export type MemberMutationResult =
  | { success: true; memberId: string }
  | { success: false; error: string };

export async function registerRetailMember(
  data: RetailMemberSignupInput
): Promise<MemberMutationResult> {
  try {
    const legalError = validateLegalConsents({
      agreedMaster: data.agreedMaster,
      agreedUserAgreement: data.agreedUserAgreement,
      agreedPrivacyPolicy: data.agreedPrivacyPolicy,
      agreedThirdParty: data.agreedThirdParty,
      agreedShoppingInfo: data.agreedShoppingInfo,
    });
    if (legalError) return { success: false, error: legalError };

    const email = data.email.trim().toLowerCase();
    const loginId = data.loginId.trim();

    if (!email || !loginId) {
      return { success: false, error: SIGNUP_ERRORS.emailId };
    }
    if (data.password !== data.confirmPassword) {
      return { success: false, error: SIGNUP_ERRORS.passwordMismatch };
    }

    const pwError = validateMemberPassword(data.password, loginId);
    if (pwError) return { success: false, error: pwError };

    const mobileLocal = sanitizeBdLocalPhone(data.mobilePhone);
    if (isBangladeshCountry(data.country)) {
      if (!isValidBdMobile(mobileLocal)) {
        return { success: false, error: SIGNUP_ERRORS.mobile };
      }
    } else if (!mobileLocal || mobileLocal.length < 8) {
      return { success: false, error: SIGNUP_ERRORS.mobile };
    }

    const whatsapp = normalizeWhatsApp(
      sanitizeBdLocalPhone(data.whatsapp.trim()) || mobileLocal,
      data.whatsappCountryCode || data.mobileCode
    );
    if (!whatsapp || whatsapp.length < 10) {
      return { success: false, error: SIGNUP_ERRORS.whatsapp };
    }

    if (data.memberType === 'BUSINESS') {
      if (!data.companyName.trim()) {
        return { success: false, error: SIGNUP_ERRORS.companyName };
      }
      if (!data.businessRegistrationNumber.trim()) {
        return { success: false, error: SIGNUP_ERRORS.businessRegNo };
      }
    }

    if (
      !data.country ||
      !data.addressLine1.trim() ||
      !data.city.trim() ||
      (data.memberType === 'RETAIL' && (!data.name.trim() || !data.englishName.trim())) ||
      (data.memberType === 'BUSINESS' && !data.englishName.trim())
    ) {
      return { success: false, error: SIGNUP_ERRORS.requiredFields };
    }

    if (isBangladeshCountry(data.country) && !data.stateProvince.trim()) {
      return { success: false, error: 'Please select your division (বিভাগ).' };
    }

    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail && existingEmail.email !== GUEST_MEMBER_EMAIL) {
      return { success: false, error: SIGNUP_ERRORS.duplicateEmail };
    }

    const existingLogin = await prisma.user.findUnique({ where: { loginId } });
    if (existingLogin) {
      return { success: false, error: SIGNUP_ERRORS.duplicateId };
    }

    const isBusiness = data.memberType === 'BUSINESS';
    const displayName = isBusiness
      ? data.companyName.trim()
      : data.name.trim();

    const payload = {
      email,
      password: hashMemberPassword(data.password),
      name: displayName,
      role: isBusiness ? ('BUSINESS' as const) : ('RETAIL' as const),
      loginId,
      englishName: data.englishName.trim(),
      phonetics: data.phonetics.trim() || (isBusiness ? null : displayName),
      companyName: isBusiness ? data.companyName.trim() : null,
      businessRegistrationNumber: isBusiness
        ? data.businessRegistrationNumber.trim()
        : null,
      businessStatus: isBusiness ? ('PENDING' as const) : null,
      country: data.country,
      addressLine1: data.addressLine1.trim(),
      addressLine2: data.addressLine2.trim() || null,
      city: data.city.trim(),
      stateProvince: data.stateProvince.trim() || null,
      zipPostal: data.noZipPostal ? null : data.zipPostal.trim() || null,
      noZipPostal: data.noZipPostal,
      telephoneCode: data.telephoneCode,
      telephone: sanitizeBdLocalPhone(data.telephone) || mobileLocal,
      mobileCode: data.mobileCode,
      mobilePhone: mobileLocal,
      whatsapp,
      whatsappNotify: data.whatsappNotify,
      nickname: data.nickname.trim() || data.englishName.trim(),
      gender: data.gender,
      dateOfBirth: parseOptionalDate(data.birthYear, data.birthMonth, data.birthDay),
      birthCalendar: data.birthCalendar,
      anniversary: parseOptionalDate(
        data.anniversaryYear,
        data.anniversaryMonth,
        data.anniversaryDay
      ),
      referrer: data.referrer.trim() || null,
      agreedToTerms: true,
      agreedToTermsAt: new Date(),
      agreedToPrivacyPolicy: data.agreedPrivacyPolicy,
      agreedToThirdParty: data.agreedThirdParty,
      agreedToShoppingInfo: data.agreedShoppingInfo,
    };

    const created = await prisma.user.create({ data: payload });
    return { success: true, memberId: created.id };
  } catch (error) {
    console.error('❌ 회원 가입 실패:', error);
    return { success: false, error: SIGNUP_ERRORS.generic };
  }
}

export type MemberLoginResult =
  | { success: true; memberId: string; name: string }
  | { success: false; error: string };

export async function loginRetailMember(data: {
  loginOrEmail: string;
  password: string;
}): Promise<MemberLoginResult> {
  try {
    const key = data.loginOrEmail.trim().toLowerCase();
    if (!key || !data.password) {
      return { success: false, error: 'ID(또는 이메일)와 비밀번호를 입력해 주세요.' };
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: key }, { loginId: data.loginOrEmail.trim() }],
        role: { in: ['RETAIL', 'BUSINESS'] },
      },
    });

    if (!user || user.email === GUEST_MEMBER_EMAIL) {
      return { success: false, error: 'No account found with this ID or email.' };
    }
    if (!verifyMemberPassword(data.password, user.password)) {
      return { success: false, error: 'Incorrect password.' };
    }

    return {
      success: true,
      memberId: user.id,
      name: user.companyName ?? user.name,
    };
  } catch (error) {
    console.error('❌ 로그인 실패:', error);
    return { success: false, error: '로그인 중 오류가 발생했습니다.' };
  }
}

function serializeAdminMember(user: {
  id: string;
  email: string;
  loginId: string | null;
  role: string;
  name: string;
  companyName: string | null;
  businessRegistrationNumber: string | null;
  businessStatus: string | null;
  englishName: string | null;
  country: string | null;
  city: string | null;
  whatsapp: string | null;
  whatsappNotify: boolean;
  mobilePhone: string | null;
  telephone: string | null;
  nickname: string | null;
  gender: string | null;
  referrer: string | null;
  createdAt: Date;
}): AdminMemberRecord {
  return {
    id: user.id,
    email: user.email,
    loginId: user.loginId,
    role: user.role,
    name: user.name,
    companyName: user.companyName,
    businessRegistrationNumber: user.businessRegistrationNumber,
    businessStatus: user.businessStatus,
    englishName: user.englishName,
    country: user.country,
    city: user.city,
    whatsapp: user.whatsapp,
    whatsappNotify: user.whatsappNotify,
    mobilePhone: user.mobilePhone,
    telephone: user.telephone,
    nickname: user.nickname,
    gender: user.gender,
    referrer: user.referrer,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function getAdminMembers(): Promise<AdminMemberRecord[]> {
  try {
    const rows = await prisma.user.findMany({
      where: {
        role: { in: ['RETAIL', 'BUSINESS'] },
        loginId: { not: null },
        NOT: { email: GUEST_MEMBER_EMAIL },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(serializeAdminMember);
  } catch (error) {
    console.error('❌ 회원 목록 로딩 실패:', error);
    return [];
  }
}

export async function getAdminMemberDetail(
  memberId: string
): Promise<AdminMemberDetail | null> {
  try {
    const user = await prisma.user.findFirst({
      where: {
        id: memberId,
        role: { in: ['RETAIL', 'BUSINESS'] },
        NOT: { email: GUEST_MEMBER_EMAIL },
      },
    });
    if (!user) return null;

    return {
      ...serializeAdminMember(user),
      phonetics: user.phonetics,
      addressLine1: user.addressLine1,
      addressLine2: user.addressLine2,
      stateProvince: user.stateProvince,
      zipPostal: user.zipPostal,
      noZipPostal: user.noZipPostal,
      telephoneCode: user.telephoneCode,
      mobileCode: user.mobileCode,
      dateOfBirth: user.dateOfBirth?.toISOString().slice(0, 10) ?? null,
      birthCalendar: user.birthCalendar,
      anniversary: user.anniversary?.toISOString().slice(0, 10) ?? null,
      agreedToTerms: user.agreedToTerms,
      agreedToTermsAt: user.agreedToTermsAt?.toISOString() ?? null,
      agreedToPrivacyPolicy: user.agreedToPrivacyPolicy,
      agreedToThirdParty: user.agreedToThirdParty,
      agreedToShoppingInfo: user.agreedToShoppingInfo,
    };
  } catch (error) {
    console.error('❌ 회원 상세 로딩 실패:', error);
    return null;
  }
}
