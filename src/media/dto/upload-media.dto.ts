import {
	EnumLanguage,
	MediaType,
	MicrodataType,
	ObjectType,
	VideoType
} from '@prisma/client'
import { Type } from 'class-transformer'
import {
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	Max,
	MaxLength,
	Min,
	ValidateNested
} from 'class-validator'
import { i18nValidationMessage } from 'nestjs-i18n'

export class MediaTranslationDto {
	@IsEnum(EnumLanguage)
	language: EnumLanguage

	@IsString({ message: i18nValidationMessage('validation.string') })
	@MaxLength(60, {
		message: i18nValidationMessage('validation.max_length', { max: 60 })
	})
	altText: string
}

export class UploadMediaDto {
	@IsString()
	@IsNotEmpty()
	objectId: string

	@IsEnum(ObjectType)
	@IsNotEmpty()
	objectType: ObjectType

	@IsEnum(MediaType)
	@IsOptional()
	type?: MediaType = MediaType.GALLERY

	@IsInt()
	@IsOptional()
	order?: number

	@IsEnum(VideoType)
	@IsOptional()
	videoType?: VideoType

	@IsEnum(MicrodataType)
	@IsOptional()
	microdataType?: MicrodataType = MicrodataType.OPEN_GRAPH

	@IsInt()
	@IsOptional()
	@Min(1)
	@Max(10000)
	width?: number

	@IsInt()
	@IsOptional()
	height?: number

	@IsInt()
	@IsOptional()
	duration?: number

	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => MediaTranslationDto)
	translations?: MediaTranslationDto[]
}
