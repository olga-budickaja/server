import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from 'prisma.service'
import { Prisma } from 'src/generated/prisma/client'
import { MessagesService } from 'src/languages/messages/messages.service'
import { generateUniqueSlug } from 'src/utils/generate-unique-slug'

import {
	CreateAttributeDto,
	UpdateAttributeDto
} from './dto/create-attribute.dto'
import { ReorderAttributeDto } from './dto/reorder-attribute.dto'
import {
	AttributeValueWithTranslations,
	CreateAttributeValueDtoWithTranslations
} from './types/attribute-with-translation.type'

@Injectable()
export class AttributeService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly messageService: MessagesService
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
				values: true,
				translations: {
					orderBy: { name: 'desc' }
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
					orderBy: { order: 'desc' }
				},
				translations: {
					orderBy: { name: 'desc' }
				}
			}
		})

		return attributes
	}

	async create(
		storeId: string,
		dto: CreateAttributeDto,
		lang: string = 'en'
	) {
		if (!dto.translations || dto.translations.length === 0) {
			const message = this.messageService.required('slug', lang)
			throw new BadRequestException(message)
		}

		const slugs = await generateUniqueSlug(
			dto.translations.map(t => t.name),
			this.prisma
		)

		return this.prisma.attribute.create({
			data: {
				storeId,
				type: dto.type,
				isFilterable: dto.isFilterable ?? false,
				isRequired: dto.isRequired ?? false,
				translations: {
					create: dto.translations.map((t, i) => ({
						storeId,
						language: t.language,
						name: t.name,
						slug: slugs[i]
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
		dto: UpdateAttributeDto,
		lang: string = 'en'
	) {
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

		const slugs = dto.translations
			? await generateUniqueSlug(
					dto.translations.map(t => t.name),
					this.prisma
				)
			: []

		const translationUpserts = dto.translations?.map((t, i) => ({
			where: {
				attributeId_language: { attributeId, language: t.language }
			},
			update: { name: t.name, slug: slugs[i] },
			create: {
				attributeId,
				storeId,
				language: t.language,
				name: t.name,
				slug: slugs[i]
			}
		}))

		const attributeValues: AttributeValueWithTranslations[] =
			attribute.values as AttributeValueWithTranslations[]
		const dtoValues: CreateAttributeValueDtoWithTranslations[] =
			dto.values ?? []

		const valueUpsertsForExisting = dtoValues
			.map(v => {
				const existingValue = attributeValues.find(
					val =>
						val.value === v.value &&
						(!v.translations ||
							v.translations.every(dtoTrans =>
								val.translations.some(
									dbTrans =>
										dbTrans.language ===
											dtoTrans.language &&
										dbTrans.label === dtoTrans.label
								)
							))
				)
				if (!existingValue) return null

				const translationsUpsert = v.translations?.map(t => ({
					where: {
						attributeValueId_language: {
							attributeValueId: existingValue.id,
							language: t.language
						}
					},
					update: { label: t.label },
					create: { language: t.language, label: t.label }
				}))

				return {
					where: { id: existingValue.id },
					update: {
						value: v.value,
						order: v.order ?? 1,
						translations: translationsUpsert
							? { upsert: translationsUpsert }
							: undefined
					}
				}
			})
			.filter(
				Boolean
			) as Prisma.AttributeValueUpsertWithWhereUniqueWithoutAttributeInput[]

		const valueCreatesForNew = dtoValues
			.filter(
				v =>
					!attributeValues.some(
						val =>
							val.value === v.value &&
							(!v.translations ||
								v.translations.every(dtoTrans =>
									val.translations.some(
										dbTrans =>
											dbTrans.language ===
												dtoTrans.language &&
											dbTrans.label === dtoTrans.label
									)
								))
					)
			)
			.map(v => ({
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

		return this.prisma.attribute.update({
			where: { id: attributeId },
			data: {
				type: dto.type ?? attribute.type,
				isFilterable: dto.isFilterable ?? attribute.isFilterable,
				isRequired: dto.isRequired ?? attribute.isRequired,

				translations: translationUpserts
					? { upsert: translationUpserts }
					: undefined,
				values: {
					upsert: valueUpsertsForExisting.length
						? valueUpsertsForExisting
						: undefined,
					create: valueCreatesForNew.length
						? valueCreatesForNew
						: undefined
				}
			},
			include: {
				translations: true,
				values: { include: { translations: true } }
			}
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

			await this.prisma.$transaction(
				ids.map((id, index) =>
					this.prisma.attributeValue.update({
						where: { id },
						data: { order: index + 1 }
					})
				)
			)
		})
	}

	async delete(id: string) {
		return await this.prisma.attribute.delete({
			where: { id }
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
}
