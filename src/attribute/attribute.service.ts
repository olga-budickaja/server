import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { BreadcrumbService } from 'src/breadcrumb/breadcrumb.service'
import { MessagesService } from 'src/languages/messages/messages.service'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import { SlugService } from 'src/slug/slug.service'

import {
	CreateAttributeDto,
	UpdateAttributeDto
} from './dto/create-attribute.dto'
import { DeleteValuesDto } from './dto/delete-values.dto'
import { ReorderAttributeDto } from './dto/reorder-attribute.dto'
import {
	AttributeValueWithTranslations,
	CreateAttributeValueDtoWithTranslations
} from './types/attribute-with-translation.type'

@Injectable()
export class AttributeService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService,
		private readonly breadcrimbService: BreadcrumbService,
		private readonly slugService: SlugService
	) {}

	async getAllAttributesForAdmin(
		storeId: string,
		lang: string,
		page = 1,
		limit = 10
	) {
		const skip = (page - 1) * limit
		await this.validateStore(storeId, lang)
		const total = await this.prisma.attribute.count({
			where: { storeId }
		})
		const data = await this.prisma.attribute.findMany({
			where: { storeId },
			include: {
				values: { orderBy: { order: 'asc' } },
				translations: {
					orderBy: { name: 'asc' }
				}
			},
			skip,
			take: limit
		})

		return {
			data,
			meta: {
				total,
				page,
				limit,
				pages: Math.ceil(total / limit)
			}
		}
	}

	async getAllAttributesForFrontend(storeId: string, lang: string) {
		await this.validateStore(storeId, lang)
		const attributes = await this.prisma.attribute.findMany({
			where: { storeId, isFilterable: true },
			include: {
				values: {
					orderBy: { order: 'asc' }
				},
				translations: {
					orderBy: { name: 'asc' }
				}
			}
		})

		return attributes
	}

	async getById(attributeId: string, storeId: string, lang: string = 'en') {
		await this.validateStore(storeId, lang)

		const attribute = await this.prisma.attribute.findUnique({
			where: { id: attributeId },
			include: {
				translations: true,
				values: { include: { translations: true } }
			}
		})

		if (!attribute) {
			throw new NotFoundException(
				this.messageService.notFound('attribute', lang)
			)
		}

		const seo = await this.prisma.seo.findMany({
			where: { entityId: attribute.id, entityType: 'ATTRIBUTE' }
		})

		return { ...attribute, seo }
	}

	async create(
		storeId: string,
		dto: CreateAttributeDto,
		lang: string = 'en'
	) {
		await this.validateStore(storeId, lang)
		if (!dto.translations || dto.translations.length === 0) {
			const message = this.messageService.required('slug', lang)
			throw new BadRequestException(message)
		}

		return this.prisma.attribute.create({
			data: {
				storeId,
				type: dto.type,
				isFilterable: dto.isFilterable ?? false,
				isRequired: dto.isRequired ?? false,
				translations: {
					create: dto.translations.map(t => ({
						storeId,
						language: t.language,
						name: t.name
					}))
				},
				values: dto.values
					? {
							create: dto.values.map(v => ({
								value: v.value,
								order: v.order ?? 1,
								translations: v.translations
									? {
											create: v.translations.map(t => ({
												language: t.language,
												label: t.label
											}))
										}
									: undefined
							}))
						}
					: undefined
			},
			include: {
				translations: true,
				values: {
					include: {
						translations: true
					}
				}
			}
		})
	}

	async updateAttribute(
		attributeId: string,
		storeId: string,
		userId: string,
		dto: UpdateAttributeDto,
		lang: string = 'en'
	) {
		await this.validateStore(storeId, lang)

		const attribute = await this.validateAttribute(
			storeId,
			attributeId,
			userId,
			lang
		)

		const translationUpserts = dto.translations?.map(t => ({
			where: {
				attributeId_language: { attributeId, language: t.language }
			},
			update: { name: t.name },
			create: {
				storeId,
				language: t.language,
				name: t.name
			}
		}))

		const attributeValues: AttributeValueWithTranslations[] =
			attribute.values as AttributeValueWithTranslations[]
		const dtoValues: CreateAttributeValueDtoWithTranslations[] =
			dto.values ?? []

		const normalize = (v: string) => v.trim().toLowerCase()

		const seen = new Set<string>()
		for (const v of dtoValues) {
			const key = normalize(v.value)
			if (seen.has(key)) {
				throw new BadRequestException(
					`Duplicate value in request: ${v.value}`
				)
			}
			seen.add(key)
		}

		const existingMap = new Map(
			attributeValues.map(v => [normalize(v.value), v])
		)

		const dtoKeys = new Set(dtoValues.map(v => normalize(v.value)))

		const valuesToDelete = attributeValues.filter(
			v => !dtoKeys.has(normalize(v.value))
		)

		const updatePromises = dtoValues
			.filter(v => existingMap.has(normalize(v.value)))
			.map(v => {
				const existing = existingMap.get(normalize(v.value))!

				return this.prisma.attributeValue.update({
					where: { id: existing.id },
					data: {
						order: v.order ?? 1,
						translations: v.translations
							? {
									upsert: v.translations.map(t => ({
										where: {
											attributeValueId_language: {
												attributeValueId: existing.id,
												language: t.language
											}
										},
										update: { label: t.label },
										create: {
											language: t.language,
											label: t.label
										}
									}))
								}
							: undefined
					}
				})
			})

		const valuesToCreate = dtoValues
			.filter(v => !existingMap.has(normalize(v.value)))
			.map(v => ({
				value: normalize(v.value),
				order: v.order ?? 1,
				attributeId,
				translations: v.translations
					? {
							create: v.translations.map(t => ({
								language: t.language,
								label: t.label
							}))
						}
					: undefined
			}))
		// const valueUpsertsForExisting = dtoValues
		// 	.map(v => {
		// 		const existingValue = attributeValues.find(
		// 			val => val.value === v.value
		// 		)
		// 		if (!existingValue) return null

		// 		const translationsUpsert = v.translations?.map(t => ({
		// 			where: {
		// 				attributeValueId_language: {
		// 					attributeValueId: existingValue.id,
		// 					language: t.language
		// 				}
		// 			},
		// 			update: { label: t.label },
		// 			create: { language: t.language, label: t.label }
		// 		}))

		// 		return {
		// 			where: { id: existingValue.id },
		// 			update: {
		// 				value: v.value,
		// 				order: v.order ?? 1,
		// 				translations: translationsUpsert
		// 					? { upsert: translationsUpsert }
		// 					: undefined
		// 			},
		// 			create: {
		// 				value: v.value,
		// 				order: v.order ?? 1,
		// 				translations: v.translations
		// 					? {
		// 							create: v.translations.map(t => ({
		// 								language: t.language,
		// 								label: t.label
		// 							}))
		// 						}
		// 					: undefined
		// 			}
		// 		}
		// 	})
		// 	.filter(
		// 		Boolean
		// 	) as Prisma.AttributeValueUpsertWithWhereUniqueWithoutAttributeInput[]

		// const valueCreatesForNew = dtoValues
		// 	.filter(
		// 		v =>
		// 			!attributeValues.some(
		// 				val =>
		// 					val.value === v.value &&
		// 					(!v.translations ||
		// 						v.translations.every(dtoTrans =>
		// 							val.translations.some(
		// 								dbTrans =>
		// 									dbTrans.language ===
		// 										dtoTrans.language &&
		// 									dbTrans.label === dtoTrans.label
		// 							)
		// 						))
		// 			)
		// 	)
		// 	.map(v => ({
		// 		value: v.value,
		// 		order: v.order ?? 1,
		// 		translations: v.translations
		// 			? {
		// 					create: v.translations.map(t => ({
		// 						language: t.language,
		// 						label: t.label
		// 					}))
		// 				}
		// 			: undefined
		// 	}))

		// const valuesData: {
		// 	upsert?: Prisma.AttributeValueUpsertWithWhereUniqueWithoutAttributeInput[]
		// 	create?: Prisma.AttributeValueCreateWithoutAttributeInput[]
		// } = {}

		// if (valueUpsertsForExisting.length) {
		// 	valuesData.upsert = valueUpsertsForExisting
		// }

		// if (valueCreatesForNew.length) {
		// 	valuesData.create = valueCreatesForNew
		// }

		// const data: Prisma.AttributeUpdateInput = {
		// 	type: dto.type ?? attribute.type,
		// 	isFilterable: dto.isFilterable ?? attribute.isFilterable,
		// 	isRequired: dto.isRequired ?? attribute.isRequired,
		// 	...(translationUpserts?.length && {
		// 		translations: { upsert: translationUpserts }
		// 	}),
		// 	...(Object.keys(valuesData).length && { values: valuesData })
		// }
		return await this.prisma.$transaction(async prisma => {
			if (valuesToDelete.length) {
				await prisma.attributeValue.deleteMany({
					where: {
						id: { in: valuesToDelete.map(v => v.id) }
					}
				})
			}

			const updatedAttribute = await prisma.attribute.update({
				where: { id: attributeId },
				data: {
					type: dto.type ?? attribute.type,
					isFilterable: dto.isFilterable ?? attribute.isFilterable,
					isRequired: dto.isRequired ?? attribute.isRequired,
					...(translationUpserts?.length && {
						translations: { upsert: translationUpserts }
					}),
					...(valuesToCreate.length && {
						values: { create: valuesToCreate }
					})
				},
				include: {
					translations: true,
					values: { include: { translations: true } }
				}
			})

			if (updatePromises.length) {
				await Promise.all(updatePromises)
			}

			return updatedAttribute
		})
	}

	async reorder(
		storeId: string,
		dto: ReorderAttributeDto,
		lang: string = 'en'
	) {
		const { ids } = dto
		return this.prisma.$transaction(async tx => {
			const count = await tx.attribute.count({
				where: {
					storeId,
					values: {
						some: {
							id: { in: ids }
						}
					}
				}
			})

			if (count !== ids.length) {
				const message = this.messageService.notFound(
					'invalid-list',
					lang
				)
				throw new NotFoundException(message)
			}

			await Promise.all(
				ids.map((id, index) =>
					tx.attributeValue.update({
						where: { id },
						data: { order: index + 1 }
					})
				)
			)
		})
	}

	async delete(
		storeId: string,
		userId: string,
		attributeId: string,
		lang: string
	) {
		await this.validateStore(storeId, lang)
		await this.validateAttribute(storeId, attributeId, userId, lang)
		await this.slugService.deleteSlugsForEntity(
			storeId,
			attributeId,
			'ATTRIBUTE'
		)
		return await this.prisma.attribute.delete({
			where: { id: attributeId }
		})
	}

	async deleteValues(
		storeId: string,
		userId: string,
		attributeId: string,
		dto: DeleteValuesDto,
		lang: string
	) {
		await this.validateStore(storeId, lang)
		const attribute = await this.validateAttribute(
			storeId,
			attributeId,
			userId,
			lang
		)

		const { valueIds } = dto

		const existingValueIds = (attribute.values as { id: string }[])
			.map(v => v.id)
			.filter(id => valueIds.includes(id))

		if (!existingValueIds.length) {
			throw new NotFoundException('No matching values found to delete')
		}

		return this.prisma.attributeValue.deleteMany({
			where: {
				id: { in: existingValueIds },
				attributeId
			}
		})
	}

	private async validateStore(storeId: string, lang: string) {
		const store = await this.prisma.store.findUnique({
			where: { id: storeId }
		})

		if (!store) {
			throw new NotFoundException(
				this.messageService.notFound('store', lang)
			)
		}

		return store
	}

	private async validateAttribute(
		storeId: string,
		attributeId: string,
		userId: string,
		lang: string
	) {
		const attribute = await this.prisma.attribute.findUniqueOrThrow({
			where: {
				id: attributeId
			},
			include: {
				translations: true,
				values: { include: { translations: true } },
				store: {
					include: { staffs: true }
				}
			}
		})

		if (!attribute) {
			throw new NotFoundException(
				this.messageService.notFound('attribute', lang)
			)
		}

		if (attribute.store) {
			const canAccess =
				attribute.store.id === storeId &&
				(attribute.store.ownerId === userId ||
					attribute.store.staffs.some(s => s.userId === userId))

			if (!canAccess) {
				throw new NotFoundException(
					this.messageService.notFound('attribute', lang)
				)
			}
		}

		return attribute
	}
}
