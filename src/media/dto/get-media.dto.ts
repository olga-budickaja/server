import { Type } from 'class-transformer'
import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator'
import { MediaType, ObjectType } from 'src/generated/prisma/enums'

export class GetMediaDto {
	@IsOptional()
	@IsString()
	searchTerm?: string

	@IsOptional()
	@IsEnum(ObjectType)
	objectType?: ObjectType

	@IsOptional()
	@IsEnum(MediaType)
	type?: MediaType

	@IsOptional()
	@IsInt()
	@Type(() => Number)
	page?: number = 1

	@IsOptional()
	@IsInt()
	@Type(() => Number)
	limit?: number = 20
}
