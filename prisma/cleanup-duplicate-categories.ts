import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const CANONICAL = ['BASIC', 'SUNCARE', 'MASK', 'CLEANSER'] as const

function canonicalKey(name: string): string {
  const upper = name.trim().toUpperCase()
  if (upper.startsWith('BASIC')) return 'BASIC'
  if (upper.startsWith('SUN')) return 'SUNCARE'
  if (upper.startsWith('MASK')) return 'MASK'
  if (upper.startsWith('CLEAN') || upper.startsWith('CLEANG')) return 'CLEANSER'
  return upper
}

async function main() {
  const cats = await prisma.category.findMany()
  const canonicalByKey = new Map<string, string>()

  for (const name of CANONICAL) {
    const row = cats.find((c) => c.name === name)
    if (row) canonicalByKey.set(name, row.id)
  }

  for (const name of CANONICAL) {
    if (!canonicalByKey.has(name)) {
      const created = await prisma.category.create({
        data: { name, sortOrder: CANONICAL.indexOf(name) + 1 },
      })
      canonicalByKey.set(name, created.id)
      console.log(`➕ created canonical category ${name}`)
    }
  }

  for (const cat of cats) {
    const key = canonicalKey(cat.name)
    const virtual =
      cat.name.toUpperCase().includes('BEST SELLING') ||
      cat.name.toUpperCase() === 'NEW PRODUCTS'
    if (virtual) {
      const targetId = canonicalByKey.get('SUNCARE')
      if (targetId) {
        await prisma.product.updateMany({
          where: { categoryId: cat.id },
          data: { categoryId: targetId },
        })
      }
      await prisma.category.delete({ where: { id: cat.id } })
      console.log(`🗑️ removed virtual category: ${cat.name}`)
      continue
    }

    if (!(CANONICAL as readonly string[]).includes(key)) continue

    const targetId = canonicalByKey.get(key)!
    if (cat.id === targetId) continue

    const moved = await prisma.product.updateMany({
      where: { categoryId: cat.id },
      data: { categoryId: targetId },
    })
    if (moved.count > 0) {
      console.log(`↪️ moved ${moved.count} product(s) from 「${cat.name}」 → ${key}`)
    }
    await prisma.category.delete({ where: { id: cat.id } })
    console.log(`🗑️ removed duplicate category: ${cat.name}`)
  }

  console.log('✅ Category cleanup complete')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
