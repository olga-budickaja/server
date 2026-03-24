import type { Media } from 'src/generated/prisma/client'

export type MediaSearchResult = Media & {
	score: number
}
