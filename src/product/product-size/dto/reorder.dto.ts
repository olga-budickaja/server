import { IsArray, IsString } from 'class-validator'

export class ReorderProductSizeDto {
	@IsArray()
	@IsString({ each: true })
	ids!: string[]
}
