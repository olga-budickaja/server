import { Prisma } from 'src/generated/prisma/client'

export const productAdminInclude = {
	translations: true,
	seo: true,
	category: true,
	bundleItemsAsBundle: true,
	bundleItemsAsProduct: true,
	attributes: {
		include: {
			attributeValue: true,
			attribute: true
		}
	},
	productVariants: {
		include: {
			prices: true,
			attributes: true
		}
	},
	reviews: true,
	relatedFrom: {
		select: { relatedId: true }
	},
	relatedTo: {
		select: { relatedId: true }
	},
	productGroup: true
} satisfies Prisma.ProductInclude
