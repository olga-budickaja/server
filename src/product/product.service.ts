import { Injectable } from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { MediaService } from 'src/media/media.service'

import { ProductWithTranslations } from './types/product-with-translations.type'

@Injectable()
export class ProductService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly mediaService: MediaService
	) {}

	async getAllProductsForAdmin(storeId: string) {
		const products = await this.prisma.product.findMany({
			where: { storeId },
			include: {
				translations: true,
				seo: true,
				category: true
			}
		})

		return this.findProductsWithMedia(products)
	}

	private async findProductsWithMedia(products: ProductWithTranslations[]) {
		const productIds = products.map(s => s.id)
		const medias = await this.prisma.media.findMany({
			where: {
				objectId: { in: productIds },
				objectType: 'PRODUCT'
			}
		})

		const previewMap = new Map<string, (typeof medias)[number]>()

		for (const m of medias) {
			if (!previewMap.has(m.objectId)) {
				previewMap.set(m.objectId, m)
			}
		}

		const productsWithPreview = products.map(productIds => ({
			...productIds,
			preview: previewMap.get(productIds.id) ?? null
		}))

		return productsWithPreview
	}
}
