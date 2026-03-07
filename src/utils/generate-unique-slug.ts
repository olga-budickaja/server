import { PrismaService } from 'prisma.service'

import { createSlug } from './slugify'

export async function generateUniqueSlug(
	titles: string[],
	prisma: PrismaService
): Promise<string[]> {
	const slugs: string[] = []

	for (const title of titles) {
		const baseSlug = createSlug(title)
		let slug = baseSlug
		let count = 1

		while (true) {
			const [cat, prod, store] = await Promise.all([
				prisma.category.findFirst({
					where: { translations: { some: { slug } } }
				}),
				prisma.product.findFirst({
					where: { translations: { some: { slug } } }
				}),
				prisma.store.findFirst({
					where: { translations: { some: { slug } } }
				})
			])

			if (!cat && !prod && !store) break

			slug = `${baseSlug}-${count}`
			count++
		}

		slugs.push(slug)
	}

	return slugs
}
