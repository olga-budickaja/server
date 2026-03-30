import { GoogleGenerativeAI } from '@google/generative-ai'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { SeoDto } from 'src/seo/dto/seo.dto'
import { SeoSchemaType } from 'src/seo/types/seo-schema.enum'

import { GEMINI_MODEL } from './constants/gemini.constant'
import { typeContext } from './constants/type-context.constant'

@Injectable()
export class GeminiService {
	private genAI: GoogleGenerativeAI

	public constructor(private readonly configService: ConfigService) {
		this.genAI = new GoogleGenerativeAI(
			configService.getOrThrow<string>('GEMINY_API_KEY')
		)
	}
	async generateSeo(data: {
		title?: string
		description?: string
		category?: string
		language?: string
		url?: string
		type?: SeoSchemaType
	}): Promise<SeoDto | null> {
		const cacheKey = JSON.stringify(data)

		if (this.cache?.has(cacheKey)) {
			return this.cache.get(cacheKey)!
		}

		const context =
			typeContext[data.type ?? SeoSchemaType.WEB_PAGE] ?? 'website page'

		const prompt = `
			Generate SEO metadata for a ${context}.

			Language: ${data.language ?? 'en'}
			Title: ${data.title ?? ''}
			Description: ${data.description ?? ''}
			Category: ${data.category ?? ''}
			URL: ${data.url ?? ''}

			Return ONLY valid JSON:
			{
			"metaTitle": "",
			"metaDescription": "",
			"keywords": "",
			"ogTitle": "",
			"ogDescription": "",
			"ogImage": "",
			"canonical": "",
			"robots": "index,follow",
			"jsonLd": {}
			}

			Rules:
			- metaTitle max 60 characters
			- metaDescription max 160 characters
			- keywords comma separated
			- jsonLd schema.org ${data.type ?? 'WebPage'}
			- canonical must use URL if provided
			- no explanations
			`

		const text = await this.generateText(prompt)

		let parsed = this.safeJsonParse<SeoDto>(text)

		if (!parsed) {
			const cleaned = text
				.replace(/```json/g, '')
				.replace(/```/g, '')
				.trim()

			parsed = this.safeJsonParse<SeoDto>(cleaned)
		}

		if (!parsed) return null

		if (!parsed.canonical && data.url) {
			parsed.canonical = data.url
		}

		if (parsed.keywords && Array.isArray(parsed.keywords)) {
			parsed.keywords = parsed.keywords.join(', ')
		}

		this.cache?.set(cacheKey, parsed)

		return parsed
	}
	private async generateText(prompt: string) {
		const model = this.genAI.getGenerativeModel({
			model: GEMINI_MODEL
		})
		const result = await model.generateContent(prompt)
		console.log('GEMINI RAW:', result)
		return result.response.text()
	}

	private safeJsonParse<T>(text: string): T | null {
		try {
			return JSON.parse(text) as T
		} catch {
			return null
		}
	}

	private cache = new Map<string, SeoDto>()
}
