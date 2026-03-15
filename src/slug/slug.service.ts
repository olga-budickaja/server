import { Global, Injectable } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { Prisma } from 'src/generated/prisma/client'
import { EnumLanguage, SlugEntityType } from 'src/generated/prisma/enums'
import { createSlug } from 'src/utils/slugify'

@Global()
@Injectable()
export class SlugService {
	constructor(private prisma: PrismaService) {}

	async createOrUpdateSlugs(
		storeId: string,
		entityId: string,
		entityType: SlugEntityType,
		translations: { language: EnumLanguage; title: string }[]
	) {
		const history: Prisma.SlugCreateManyInput[] = []
		const cache: Prisma.SlugCacheCreateManyInput[] = []

		for (const t of translations) {
			const slug = await this.generateSlug(t.title, storeId, t.language)

			history.push({
				storeId,
				slug,
				language: t.language,
				entityType,
				entityId
			})

			cache.push({
				storeId,
				slug,
				language: t.language,
				entityType,
				entityId
			})
		}

		await this.prisma.$transaction(async prisma => {
			await prisma.slug.createMany({
				data: history
			})

			await prisma.slugCache.deleteMany({
				where: {
					storeId,
					entityId,
					entityType,
					language: { in: translations.map(t => t.language) }
				}
			})

			await prisma.slugCache.createMany({
				data: cache
			})
		})
	}

	private async generateSlug(
		title: string,
		storeId: string,
		language: EnumLanguage
	): Promise<string> {
		const baseSlug = createSlug(title)

		const existing = await this.prisma.slug.findMany({
			where: {
				storeId,
				language,
				slug: { startsWith: baseSlug }
			},
			select: { slug: true }
		})

		const slugs = existing.map(s => s.slug)

		if (!slugs.includes(baseSlug)) {
			return baseSlug
		}

		const numbers = slugs.map(slug => {
			const match = slug.match(new RegExp(`^${baseSlug}-(\\d+)$`))
			return match ? Number(match[1]) : 0
		})

		const next = Math.max(...numbers) + 1

		return `${baseSlug}-${next}`
	}
}
