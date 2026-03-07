import { IsArray, IsString } from 'class-validator'

export class ReorderProductDto {
	@IsArray()
	@IsString({ each: true })
	ids!: string[]
}
