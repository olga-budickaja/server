import { SetMetadata } from '@nestjs/common'
import { SlugEntityType } from 'src/generated/prisma/enums'

export const CREATE_SLUGS_KEY = 'create_slugs'

export interface CreateSlugsOptions {
	entityType: SlugEntityType
	translationsField?: string
}

export const CreateSlugs = (options: CreateSlugsOptions) =>
	SetMetadata(CREATE_SLUGS_KEY, options)
