import { Injectable } from '@nestjs/common'
import type { Category } from 'src/generated/prisma/client'
import { mapLanguage } from 'src/languages/utils/map-language.util'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { BreadcrumbItem } from 'src/types/breadcrumb.type'

@Injectable()
export class BreadcrumbService {
	constructor(private prisma: PrismaService) {}

	async getCategoryBreadcrumbs(
		categoryId: string,
		storeId: string,
		lang: string
	): Promise<BreadcrumbItem[]> {
		const categories = await this.prisma.$queryRaw<any[]>`
            WITH RECURSIVE category_tree AS (
            SELECT *
            FROM "categories"
            WHERE id = ${categoryId}

            UNION ALL

            SELECT c.*
            FROM "categories" c
            JOIN category_tree ct ON ct."parent_id" = c.id
            )
            SELECT * FROM category_tree;
    `

		const ids = categories.map((c: Category) => c.id)

		const [translations, slugs] = await Promise.all([
			this.prisma.categoryTranslation.findMany({
				where: {
					categoryId: { in: ids },
					language: mapLanguage(lang)
				}
			}),

			this.prisma.slugCache.findMany({
				where: {
					entityType: 'CATEGORY',
					entityId: { in: ids },
					language: mapLanguage(lang),
					storeId
				}
			})
		])

		const translationMap = new Map(translations.map(t => [t.categoryId, t]))

		const slugMap = new Map(slugs.map(s => [s.entityId, s.slug]))

		return categories.reverse().map((category: Category) => ({
			id: category.id,
			title: translationMap.get(category.id)?.title ?? '',
			slug: slugMap.get(category.id) ?? ''
		}))
	}

	async getProductBreadcrumbs(
		productId: string,
		storeId: string,
		lang: string
	): Promise<BreadcrumbItem[]> {
		const language = mapLanguage(lang)

		const product = await this.prisma.product.findUniqueOrThrow({
			where: { id: productId },
			select: {
				id: true,
				categoryId: true,
				translations: {
					where: { language },
					select: { title: true }
				}
			}
		})

		const categories = await this.prisma.$queryRaw<any[]>`
      WITH RECURSIVE category_tree AS (
        SELECT *
        FROM "categories"
        WHERE id = ${product.categoryId}

        UNION ALL

        SELECT c.*
        FROM "categories" c
        JOIN category_tree ct ON c.id = ct."parent_id"
      )
      SELECT * FROM category_tree;
  `

		const ids = categories.map((c: Category) => c.id)

		const [translations, slugs] = await Promise.all([
			this.prisma.categoryTranslation.findMany({
				where: {
					categoryId: { in: ids },
					language
				}
			}),

			this.prisma.slugCache.findMany({
				where: {
					entityType: 'CATEGORY',
					entityId: { in: ids },
					language,
					storeId
				}
			})
		])

		const translationMap = new Map(translations.map(t => [t.categoryId, t]))

		const slugMap = new Map(slugs.map(s => [s.entityId, s.slug]))

		const breadcrumbs: BreadcrumbItem[] = categories
			.reverse()
			.map((category: Category) => ({
				id: category.id,
				title: translationMap.get(category.id)?.title ?? '',
				slug: slugMap.get(category.id) ?? ''
			}))

		const productSlug = await this.prisma.slugCache.findFirstOrThrow({
			where: {
				entityType: 'PRODUCT',
				entityId: product.id,
				storeId,
				language
			}
		})

		breadcrumbs.push({
			id: product.id,
			title: product.translations[0]?.title ?? '',
			slug: productSlug.slug
		})

		return breadcrumbs
	}
}
