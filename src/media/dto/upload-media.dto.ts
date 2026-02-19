import { MediaType, MicrodataType, ObjectType, VideoType } from '@prisma/client'
import {
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString
} from 'class-validator'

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
	width?: number

	@IsInt()
	@IsOptional()
	height?: number

	@IsInt()
	@IsOptional()
	duration?: number

	@IsOptional()
	translations?: { language: string; altText: string }[]
}
