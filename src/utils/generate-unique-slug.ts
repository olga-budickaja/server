import { PrismaService } from 'prisma.service'

import { createSlug } from './slugify'

export async function generateUniqueSlug(
	titles: string[],
	storeId: string,
	prisma: PrismaService
): Promise<string[]> {
	const result: string[] = []

	for (const title of titles) {
		const baseSlug = createSlug(title)

		const [stores, categories, products, attributes] = await Promise.all([
			prisma.storeTranslation.findMany({
				where: {
					storeId,
					slug: { startsWith: baseSlug }
				},
				select: { slug: true }
			}),
			prisma.categoryTranslation.findMany({
				where: {
					storeId,
					slug: { startsWith: baseSlug }
				},
				select: { slug: true }
			}),

			prisma.productTranslation.findMany({
				where: {
					storeId,
					slug: { startsWith: baseSlug }
				},
				select: { slug: true }
			}),

			prisma.attributeTranslation.findMany({
				where: {
					storeId,
					slug: { startsWith: baseSlug }
				},
				select: { slug: true }
			})
		])

		const allSlugs = [
			...stores,
			...categories,
			...products,
			...attributes
		].map(s => s.slug)

		if (!allSlugs.includes(baseSlug)) {
			result.push(baseSlug)
			continue
		}

		const numbers = allSlugs.map(slug => {
			const match = slug.match(new RegExp(`^${baseSlug}-(\\d+)$`))
			return match ? Number(match[1]) : 0
		})

		const next = Math.max(...numbers) + 1
		result.push(`${baseSlug}-${next}`)
	}

	return result
}
