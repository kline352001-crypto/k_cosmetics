import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 고속 데이터 강제 수혈 시작...')

  const brand = await prisma.brand.upsert({
    where: { name: 'COSRX' },
    update: {},
    create: { name: 'COSRX' },
  })

  const newProducts = await prisma.category.upsert({
    where: { name: 'NEW PRODUCTS' },
    update: {},
    create: { name: 'NEW PRODUCTS' },
  })

  await prisma.category.upsert({
    where: { name: 'SUNCARE' },
    update: {},
    create: { name: 'SUNCARE' },
  })

  await prisma.product.create({
    data: {
      productName: 'abode',
      price: 5000,
      description: 'jjjjj',
      brandId: brand.id,
      categoryId: newProducts.id,
      stock: 100,
    },
  })

  console.log('🎉 [대성공] 대표님의 첫 상품 데이터가 강제로 주입되었습니다!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })