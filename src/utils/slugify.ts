import { slugify } from 'transliteration'

export function createSlug(text: string): string {
	return slugify(text, {
		lowercase: true,
		separator: '_',
		trim: true
	})
}
