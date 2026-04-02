import { Injectable } from '@nestjs/common'
import {
	EnumCurrencyCode,
	EnumLanguage,
	PriceType,
	SlugEntityType
} from 'src/generated/prisma/enums'
import { PrismaService } from 'src/libs/prisma/prisma.service'
import {
	MediaTranslationDto,
	UploadMediaDto
} from 'src/media/dto/upload-media.dto'
import { MediaService } from 'src/media/media.service'
import { JsonLdDto, SeoDto } from 'src/seo/dto/seo.dto'
import { SeoService } from 'src/seo/seo.service'
import { SeoSchemaType } from 'src/seo/types/seo-schema.enum'
import { SlugService } from 'src/slug/slug.service'
import * as XLSX from 'xlsx'

import {
	CreateProductDto,
	ProductAttributeDto,
	ProductTranslationDto,
	ProductVariantDto
} from '../dto/create-product.dto'
import { ProductService } from '../product.service'
import { ExcelRow } from './types/exel-row.type'
import { ImportResult } from './types/import-result.type'

@Injectable()
export class ProductImportService {
	constructor(
		private prisma: PrismaService,
		private readonly productService: ProductService,
		private readonly seoService: SeoService,
		private readonly mediaService: MediaService,
		private readonly slugService: SlugService
	) {}

	async importFromExcel(
		fileBuffer: Buffer,
		storeId: string,
		userId: string,
		lang: string
	) {
		const results: ImportResult[] = []

		let workbook: XLSX.WorkBook
		try {
			workbook = XLSX.read(fileBuffer, { type: 'buffer' })
		} catch (e: unknown) {
			const message =
				e && typeof e === 'object' && 'message' in e
					? (e as { message: string }).message
					: 'Failed to read Excel file'
			return [
				{
					sheetName: 'N/A',
					rowNumber: 0,
					status: 'error',
					error: message
				}
			]
		}

		function isErrorWithMessage(err: unknown): err is { message: string } {
			return (
				typeof err === 'object' &&
				err !== null &&
				'message' in err &&
				// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
				typeof (err as any).message === 'string'
			)
		}

		for (const sheetName of workbook.SheetNames) {
			const sheet = workbook.Sheets[sheetName]
			if (!sheet) {
				results.push({
					sheetName,
					rowNumber: 0,
					status: 'error',
					error: 'Sheet is empty or missing'
				})
				continue
			}

			const rows: ExcelRow[] = XLSX.utils.sheet_to_json(sheet, {
				defval: null
			})
			if (!rows.length) {
				results.push({
					sheetName,
					rowNumber: 0,
					status: 'error',
					error: 'Sheet has no rows'
				})
				continue
			}

			const dtos: { dto: CreateProductDto; rowNumber: number }[] = []

			for (let i = 0; i < rows.length; i++) {
				const row = rows[i]
				if (!row || Object.keys(row).length === 0) {
					results.push({
						sheetName,
						rowNumber: i + 2,
						status: 'error',
						error: 'Empty row'
					})
					continue
				}

				try {
					const dto = await this.mapRowToCreateDto(row)
					dtos.push({ dto, rowNumber: i + 2 })
				} catch (e: unknown) {
					const message = isErrorWithMessage(e)
						? e.message
						: 'Mapping error'
					results.push({
						sheetName,
						rowNumber: i + 2,
						status: 'error',
						error: message
					})
				}
			}

			if (!dtos.length) continue

			await this.prisma.$transaction(async () => {
				for (const { dto, rowNumber } of dtos) {
					try {
						const product = await this.productService.createProduct(
							storeId,
							userId,
							dto,
							lang
						)

						results.push({
							sheetName,
							rowNumber,
							status: 'success',
							productId: product.id
						})

						try {
							await this.uploadImagesFromRow(
								dto,
								product.id,
								lang
							)
						} catch (e: unknown) {
							const msg = isErrorWithMessage(e)
								? e.message
								: 'Image upload failed'
							results.push({
								sheetName,
								rowNumber,
								status: 'error',
								error: msg
							})
						}

						try {
							await this.slugService.createOrUpdateSlugs(
								storeId,
								product.id,
								'PRODUCT',
								dto.translations!
							)
						} catch (e: unknown) {
							const msg = isErrorWithMessage(e)
								? e.message
								: 'Error with creating slug'
							results.push({
								sheetName,
								rowNumber,
								status: 'error',
								error: msg
							})
						}

						try {
							const medias = await this.prisma.media.findMany({
								where: {
									objectId: product.id
								},
								select: { publicId: true }
							})
							for (const translation of product.translations) {
								const seoDto = this.mapSeo(
									dto,
									translation.language,
									medias[0].publicId
								)

								await this.seoService.create(
									storeId,
									product.id,
									SlugEntityType.PRODUCT,
									seoDto,
									userId,
									translation.language
								)
							}
						} catch (e: unknown) {
							const msg = isErrorWithMessage(e)
								? e.message
								: 'Error with creating seo'
							results.push({
								sheetName,
								rowNumber,
								status: 'error',
								error: msg
							})
						}
					} catch (e: unknown) {
						const message = isErrorWithMessage(e)
							? e.message
							: 'Creation failed'
						results.push({
							sheetName,
							rowNumber,
							status: 'error',
							error: message
						})
					}
				}
			})
		}

		return results
	}

	private async mapRowToCreateDto(row: ExcelRow): Promise<CreateProductDto> {
		return {
			categoryId: row.CategoryId || undefined,
			groupId: row.GroupId || undefined,
			basePrice: row.Price ? Number(row.Price) : undefined,
			isActive: row.IsActive ?? true,
			isFeatured: row.IsFeatured ?? false,
			order: row.Order ? Number(row.Order) : undefined,

			translations: this.mapTranslations(row),

			attributes: this.mapAttributes(row),

			variants: await this.mapVariants(row),

			relatedProductIds: this.mapRelated(row)
		}
	}

	private mapTranslations(row: ExcelRow): ProductTranslationDto[] {
		const translations: ProductTranslationDto[] = []

		const languages = this.extractLanguages(row)

		for (const lang of languages) {
			const title = this.asString(row[`Title_${lang}`])
			const description = this.asString(row[`Description_${lang}`])

			if (!title) continue

			translations.push({
				language: lang,
				title,
				description
			})
		}

		return translations
	}

	private mapMediaTranslations(row: ExcelRow): MediaTranslationDto[] {
		const translations: MediaTranslationDto[] = []

		const languages = this.extractLanguages(row)

		for (const lang of languages) {
			const altText = this.asString(row[`Images_${lang}_AltText`])

			if (!altText) continue

			translations.push({
				language: lang,
				altText
			})
		}

		return translations
	}

	private extractLanguages(row: ExcelRow): EnumLanguage[] {
		const langs = new Set<EnumLanguage>()

		for (const key of Object.keys(row)) {
			const match = key.match(/^Title_(.+)$/)
			if (!match) continue

			const lang = match[1].toUpperCase()

			if (this.isEnumLanguage(lang)) {
				langs.add(lang)
			}
		}

		return Array.from(langs)
	}

	private mapAttributes(row: Record<string, any>): ProductAttributeDto[] {
		const attributes: ProductAttributeDto[] = []

		for (let i = 1; i <= 10; i++) {
			const attr = this.asString(row[`Attribute${i}`])
			const value = this.asString(row[`Attribute${i}Value`])

			if (!attr) continue

			attributes.push({
				attributeId: attr,
				attributeValueId: value || undefined
			})
		}

		return attributes
	}

	private mapImages(
		row: Record<string, any>,
		productId: string
	): UploadMediaDto[] {
		const medias: UploadMediaDto[] = []

		for (let i = 1; i <= 10; i++) {
			const order = this.asNumber(row[`Image${i}Order`])
			const width = this.asNumber(row[`Image${i}Width`]) ?? 1080
			const height = this.asNumber(row[`Image${i}Height`]) ?? 1080
			const duration = this.asNumber(row[`Image${i}Height`]) ?? 1
			const translations = this.mapMediaTranslations(row)

			medias.push({
				objectId: productId,
				objectType: 'PRODUCT',
				type: 'GALLERY',
				order,
				microdataType: 'OPEN_GRAPH',
				width,
				height,
				duration,
				translations
			})
		}

		return medias
	}

	private mapSeo(
		row: Record<string, any>,
		lang: EnumLanguage = 'EN',
		ogImage?: string
	): SeoDto {
		const metaTitle =
			this.asString(row[`SEO_${lang}_MetaTitle`]) ?? undefined
		const metaDescription =
			this.asString(row[`SEO_${lang}_MetaDescription`]) ?? undefined
		const keywords = this.asString(row[`SEO_${lang}_keywords`]) ?? undefined
		const ogTitle = this.asString(row[`SEO_${lang}_ogTitle`]) ?? undefined
		const ogDescription =
			this.asString(row[`SEO_${lang}_ogDescription`]) ?? undefined
		const canonical =
			this.asString(row[`SEO_${lang}_canonical`]) ?? undefined
		const robots = this.asString(row[`SEO_${lang}_robots`]) ?? undefined

		const jsonLd: JsonLdDto = {
			'@context': 'https://schema.org',
			'@type': SeoSchemaType.PRODUCT,
			name: metaTitle ?? '',
			description: metaDescription,
			url: canonical
		}

		const seo = {
			language: lang,
			metaTitle,
			entityType: SlugEntityType.PRODUCT,
			slugEntityType: SlugEntityType.PRODUCT,
			metaDescription,
			keywords,
			ogTitle,
			ogDescription,
			ogImage: ogImage ?? undefined,
			canonical,
			robots,
			jsonLd: jsonLd ? jsonLd : undefined
		}

		return seo
	}

	private async mapVariants(row: ExcelRow): Promise<ProductVariantDto[]> {
		const variants: ProductVariantDto[] = []

		const currencyCodes = new Set<EnumCurrencyCode>()
		for (let i = 1; i <= 10; i++) {
			const raw = this.asString(row[`Variant${i}Currency`]) ?? 'UAH'
			const code = raw.toUpperCase()
			if (this.isEnumCurrencyCode(code)) currencyCodes.add(code)
		}

		const currencies = await this.prisma.currency.findMany({
			where: { code: { in: Array.from(currencyCodes) } },
			select: { id: true, code: true }
		})

		const currencyMap = new Map<string, string>()
		for (const cur of currencies) {
			currencyMap.set(cur.code, cur.id)
		}

		for (let i = 1; i <= 10; i++) {
			const stock = this.asNumber(row[`Variant${i}Stock`])
			const price = this.asNumber(row[`Variant${i}Price`])
			if (!stock && !price) continue

			const attributes: ProductAttributeDto[] = []
			for (let j = 1; j <= 5; j++) {
				const attr = this.asString(row[`Variant${i}Attr${j}`])
				const value = this.asString(row[`Variant${i}Attr${j}Value`])
				if (!attr) continue
				attributes.push({ attributeId: attr, attributeValueId: value })
			}

			const rawCurrency =
				this.asString(row[`Variant${i}Currency`]) ?? 'USD'

			const currencyCode = this.isEnumCurrencyCode(
				rawCurrency.toUpperCase()
			)
				? rawCurrency.toUpperCase()
				: 'UAH'

			const currencyId = currencyMap.get(currencyCode)!

			variants.push({
				stock,
				attributes,
				prices: [
					{
						currencyId,
						type: PriceType.RETAIL,
						amount: price ?? 0
					}
				]
			})
		}

		return variants
	}

	private mapRelated(row: ExcelRow): string[] | undefined {
		const related = this.asString(row.Related)

		if (!related) return undefined

		return related
			.split(',')
			.map((id: string) => id.trim())
			.filter(Boolean)
	}

	private asString(value: unknown): string | undefined {
		if (typeof value === 'string' && value.trim()) return value
		return undefined
	}

	private asNumber(value: unknown): number | undefined {
		if (typeof value === 'number') return value
		if (typeof value === 'string' && value.trim()) return Number(value)
		return undefined
	}

	private asBoolean(value: unknown, defaultVal: boolean): boolean {
		if (typeof value === 'boolean') return value
		if (typeof value === 'string') {
			return value.toLowerCase() === 'true'
		}
		return defaultVal
	}

	private isEnumLanguage(value: string): value is EnumLanguage {
		return Object.values(EnumLanguage).includes(value as EnumLanguage)
	}

	private isEnumCurrencyCode(value: string): value is EnumCurrencyCode {
		return Object.values(EnumCurrencyCode).includes(
			value as EnumCurrencyCode
		)
	}

	private async uploadImagesFromRow(
		row: Record<string, any>,
		productId: string,
		lang: string
	) {
		const mediaDtos = this.mapImages(row, productId)

		for (const dto of mediaDtos) {
			const url = this.asString(row[`Image${dto.order}`])
			if (!url) continue

			const file = await this.downloadFile(url)

			await this.mediaService.uploadFile(file, dto, lang)
		}
	}

	private async downloadFile(url: string): Promise<Express.Multer.File> {
		const response = await fetch(url)
		const buffer = Buffer.from(await response.arrayBuffer())

		return {
			buffer,
			originalname: url.split('/').pop() ?? 'file.bin',
			mimetype:
				response.headers.get('content-type') ??
				'application/octet-stream',
			size: buffer.length
		} as Express.Multer.File
	}
}
