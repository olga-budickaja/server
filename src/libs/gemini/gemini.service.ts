import { GoogleGenerativeAI } from '@google/generative-ai'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { SeoDto } from 'src/seo/dto/seo.dto'
import { SeoSchemaType } from 'src/seo/types/seo-schema.enum'

import { GEMINI_MODEL } from './constants/gemini.constant'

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
		const prompt = `
		  Generate SEO metadata for a ${data.type} page.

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
			- metaTitle максимум 60 символів
			- metaDescription максимум 160 символів
			- keywords через кому
			- jsonLd schema.org ${data.type}
			- without explanations
		`

		const text = await this.generateText(prompt)

		const parsed = this.safeJsonParse<SeoDto>(text)
		if (parsed) return parsed

		const cleaned = text
			.replace(/```json/g, '')

			.replace(/```/g, '')
			.trim()
		return this.safeJsonParse<SeoDto>(cleaned)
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
}
