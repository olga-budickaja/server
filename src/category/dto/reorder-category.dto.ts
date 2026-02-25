import { IsArray, IsString } from 'class-validator'

export class ReorderCategoryDto {
	@IsArray()
	@IsString({ each: true })
	ids!: string[]
}
