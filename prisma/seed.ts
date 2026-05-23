import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/** DB에 등록하면 안 되는 가상 카테고리명 */
const NEW_PRODUCTS_CATEGORY_NAME = 'NEW PRODUCTS'

const REGULAR_CATEGORIES = [
  { name: 'BASIC', sortOrder: 1 },
  { name: 'SUNCARE', sortOrder: 2 },
  { name: 'MASK', sortOrder: 3 },
  { name: 'CLEANSER', sortOrder: 4 },
] as const

type DemoProduct = {
  productName: string
  categoryName: (typeof REGULAR_CATEGORIES)[number]['name']
  barcode: string
  price: number
  capacity: string
  weightGrams: number
  description: string
  msrpKrwToBdt: number
  currentPriceBdt: number
  discountRate: number
  intlShippingFee: number
  customsDuty: number
  localDeliveryFee: number
  stock: number
  isNewProduct?: boolean
  isBestSellingInKorea?: boolean
}

const DEMO_PRODUCTS: DemoProduct[] = [
  {
    productName: 'Hydra Balance Essence',
    categoryName: 'BASIC',
    barcode: '8801234567890',
    price: 28000,
    capacity: '150ml',
    weightGrams: 180,
    description:
      'Daily hydration essence for wholesale partners. Transparent landed pricing in Taka.',
    msrpKrwToBdt: 2100,
    currentPriceBdt: 1750,
    discountRate: 17,
    intlShippingFee: 120,
    customsDuty: 85,
    localDeliveryFee: 45,
    stock: 200,
  },
  {
    productName: 'UV Shield Fluid SPF50+',
    categoryName: 'SUNCARE',
    barcode: '8801234567891',
    price: 32000,
    capacity: '50ml',
    weightGrams: 95,
    description:
      'Lightweight Korean sun fluid — also featured in NEW PRODUCTS for launch visibility.',
    msrpKrwToBdt: 2400,
    currentPriceBdt: 1980,
    discountRate: 18,
    intlShippingFee: 110,
    customsDuty: 80,
    localDeliveryFee: 40,
    stock: 150,
    isNewProduct: true,
  },
  {
    productName: 'Overnight Repair Mask',
    categoryName: 'MASK',
    barcode: '8801234567892',
    price: 45000,
    capacity: '100ml',
    weightGrams: 220,
    description:
      'Intensive sleeping mask — curated as Best Selling in Korea for Bangladesh buyers.',
    msrpKrwToBdt: 3200,
    currentPriceBdt: 2650,
    discountRate: 17,
    intlShippingFee: 140,
    customsDuty: 95,
    localDeliveryFee: 50,
    stock: 120,
    isBestSellingInKorea: true,
  },
  {
    productName: 'Gentle pH Gel Cleanser',
    categoryName: 'CLEANSER',
    barcode: '8801234567893',
    price: 22000,
    capacity: '200ml',
    weightGrams: 240,
    description: 'Low-pH cleanser for sensitive skin — stable supply from Seoul HQ.',
    msrpKrwToBdt: 1650,
    currentPriceBdt: 1380,
    discountRate: 16,
    intlShippingFee: 100,
    customsDuty: 70,
    localDeliveryFee: 40,
    stock: 180,
  },
]

async function main() {
  console.log('🌱 카탈로그 데모 데이터 시드 시작...')

  const brand = await prisma.brand.upsert({
    where: { name: 'COSRX' },
    update: {},
    create: { name: 'COSRX' },
  })

  const categoryByName: Record<string, string> = {}

  for (const row of REGULAR_CATEGORIES) {
    const cat = await prisma.category.upsert({
      where: { name: row.name },
      update: { sortOrder: row.sortOrder },
      create: { name: row.name, sortOrder: row.sortOrder },
    })
    categoryByName[row.name] = cat.id
  }

  const legacyNewCat = await prisma.category.findUnique({
    where: { name: NEW_PRODUCTS_CATEGORY_NAME },
  })
  if (legacyNewCat) {
    const suncareId = categoryByName.SUNCARE
    if (suncareId) {
      await prisma.product.updateMany({
        where: { categoryId: legacyNewCat.id },
        data: { categoryId: suncareId, isNewProduct: true },
      })
    }
    const remaining = await prisma.product.count({
      where: { categoryId: legacyNewCat.id },
    })
    if (remaining === 0) {
      await prisma.category.delete({ where: { id: legacyNewCat.id } })
      console.log('🗑️ 잘못된 「NEW PRODUCTS」 카테고리 제거')
    }
  }

  for (const demo of DEMO_PRODUCTS) {
    const categoryId = categoryByName[demo.categoryName]
    if (!categoryId) continue

    await prisma.product.upsert({
      where: { barcode: demo.barcode },
      update: {
        productName: demo.productName,
        brandId: brand.id,
        categoryId,
        price: demo.price,
        capacity: demo.capacity,
        weightGrams: demo.weightGrams,
        description: demo.description,
        stock: demo.stock,
        msrpKrwToBdt: demo.msrpKrwToBdt,
        currentPriceBdt: demo.currentPriceBdt,
        discountRate: demo.discountRate,
        intlShippingFee: demo.intlShippingFee,
        customsDuty: demo.customsDuty,
        localDeliveryFee: demo.localDeliveryFee,
        isNewProduct: Boolean(demo.isNewProduct),
        isBestSellingInKorea: Boolean(demo.isBestSellingInKorea),
      },
      create: {
        productName: demo.productName,
        brandId: brand.id,
        categoryId,
        barcode: demo.barcode,
        price: demo.price,
        capacity: demo.capacity,
        weightGrams: demo.weightGrams,
        description: demo.description,
        stock: demo.stock,
        images: [],
        msrpKrwToBdt: demo.msrpKrwToBdt,
        currentPriceBdt: demo.currentPriceBdt,
        discountRate: demo.discountRate,
        intlShippingFee: demo.intlShippingFee,
        customsDuty: demo.customsDuty,
        localDeliveryFee: demo.localDeliveryFee,
        isNewProduct: Boolean(demo.isNewProduct),
        isBestSellingInKorea: Boolean(demo.isBestSellingInKorea),
      },
    })
    console.log(`✅ ${demo.categoryName} · ${demo.productName}`)
  }

  console.log('🎉 카테고리별 데모 상품 시드 완료 (BASIC / SUNCARE / MASK / CLEANSER)')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
