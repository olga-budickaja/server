import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'prisma.service';
import { ObjectType, PromotionTargetRole, PromotionTargetType } from 'src/generated/prisma/enums';
import { MessagesService } from 'src/languages/messages/messages.service';
import { generateUniqueSlug } from 'src/utils/generate-unique-slug';



import { ProductService } from '../product.service';
import { CreatePromotionDto, PromotionTranslationDto, UpdatePromotionDto } from './dto/promotion.dto';














@Injectable()
export class ProductPromotionService {
	constructor(
		private prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly productSevice: ProductService
	) {}

	// async getAllPromotions(storeId: string, lang: string) {
	// 	await this.productSevice.validateStore(storeId, lang)

	// 	return this.prisma.promotion.findMany({
	// 		where: { storeId },
	// 		include: {
	// 			conditions: true,
	// 			actions: true,
	// 			targets: true
	// 		},
	// 		orderBy: { priority: 'desc' }
	// 	})
	// }

	// async getPromotion(
	// 	storeId: string,
	// 	userId: string,
	// 	promotionId: string,
	// 	lang: string
	// ) {
	// 	await this.productSevice.validateStoreByCreateEdit(
	// 		storeId,
	// 		userId,
	// 		lang
	// 	)

	// 	const promotion = await this.prisma.promotion.findUnique({
	// 		where: { id: promotionId },
	// 		include: {
	// 			conditions: true,
	// 			actions: true,
	// 			targets: true
	// 		}
	// 	})
	// 	if (!promotion)
	// 		throw new NotFoundException(
	// 			this.messageService.notFound('promotion', lang)
	// 		)
	// 	return promotion
	// }

	// async createPromotion(
	// 	storeId: string,
	// 	userId: string,
	// 	dto: CreatePromotionDto,
	// 	lang: string
	// ) {
	// 	await this.productSevice.validateStoreByCreateEdit(
	// 		storeId,
	// 		userId,
	// 		lang
	// 	)

	// 	const slugs = await generateUniqueSlug(
	// 		dto.translations.map(t => t.title),
	// 		this.prisma
	// 	)

	// 	const promotion = await this.prisma.promotion.create({
	// 		data: {
	// 			type: dto.type,
	// 			priority: dto.priority ?? 0,
	// 			isActive: dto.isActive ?? true,
	// 			stackable: dto.stackable ?? true,
	// 			startsAt: new Date(dto.startsAt),
	// 			endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
	// 			conditions: {
	// 				create: dto.conditions.map(c => ({
	// 					type: c.type,
	// 					operator: c.operator,
	// 					value: c.value
	// 				}))
	// 			},
	// 			actions: {
	// 				create: dto.actions.map(a => ({
	// 					type: a.type,
	// 					value: a.value
	// 				}))
	// 			},
	// 			targets: {
	// 				create: dto.targets.map(t => ({
	// 					type: t.type ?? PromotionTargetType.VARIANT,
	// 					role: t.role ?? PromotionTargetRole.TRIGGER,
	// 					entityId: t.entityId
	// 				}))
	// 			}
	// 		},
	// 		include: {
	// 			conditions: true,
	// 			actions: true,
	// 			targets: true
	// 		}
	// 	})

	// 	return promotion
	// }

	// async updatePromotion(
	// 	storeId: string,
	// 	userId: string,
	// 	promotionId: string,
	// 	dto: UpdatePromotionDto,
	// 	lang: string
	// ) {
	// 	await this.productSevice.validateStoreByCreateEdit(
	// 		storeId,
	// 		userId,
	// 		lang
	// 	)

	// 	const existing = await this.prisma.promotion.findUnique({
	// 		where: { id: promotionId }
	// 	})
	// 	if (!existing)
	// 		throw new NotFoundException(
	// 			this.messageService.notFound('promotion', lang)
	// 		)

	// 	return this.prisma.promotion.update({
	// 		where: { id: promotionId },
	// 		data: {
	// 			type: dto.type,
	// 			priority: dto.priority,
	// 			isActive: dto.isActive,
	// 			stackable: dto.stackable,
	// 			startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
	// 			endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
	// 			conditions: dto.conditions
	// 				? {
	// 						deleteMany: {},
	// 						create: dto.conditions.map(c => ({
	// 							type: c.type,
	// 							operator: c.operator,
	// 							value: c.value
	// 						}))
	// 					}
	// 				: undefined,
	// 			actions: dto.actions
	// 				? {
	// 						deleteMany: {},
	// 						create: dto.actions.map(a => ({
	// 							type: a.type,
	// 							value: a.value
	// 						}))
	// 					}
	// 				: undefined,
	// 			targets: dto.targets
	// 				? {
	// 						deleteMany: {},
	// 						create: dto.targets.map(t => ({
	// 							type: t.type,
	// 							role: t.role,
	// 							entityId: t.entityId
	// 						}))
	// 					}
	// 				: undefined
	// 		},
	// 		include: {
	// 			conditions: true,
	// 			actions: true,
	// 			targets: true
	// 		}
	// 	})
	// }

	// async deletePromotion(
	// 	storeId: string,
	// 	userId: string,
	// 	promotionId: string,
	// 	lang: string
	// ) {
	// 	await this.productSevice.validateStoreByCreateEdit(
	// 		storeId,
	// 		userId,
	// 		lang
	// 	)
	// 	await this.prisma.promotion.delete({ where: { id: promotionId } })
	// 	return true
	// }

	// private async upsertTranslations(
	// 	productId: string,
	// 	storeId: string,
	// 	translations: PromotionTranslationDto[]
	// ) {
	// 	if (!translations?.length) return
	// 	const slugs = await generateUniqueSlug(
	// 		translations.map(t => t.title),
	// 		this.prisma
	// 	)
	// 	for (let i = 0; i < translations.length; i++) {
	// 		const t = translations[i]
	// 		await this.prisma.promotionTranslation.upsert({
	// 			where: {
	// 				promotionId_language: { promotionId, language: t.language }
	// 			},
	// 			update: { title: t.title, description: t.description },
	// 			create: {
	// 				productId,
	// 				storeId,
	// 				language: t.language,
	// 				title: t.title,
	// 				description: t.description,
	// 				slug: slugs[i]
	// 			}
	// 		})
	// 	}
	// }
}
