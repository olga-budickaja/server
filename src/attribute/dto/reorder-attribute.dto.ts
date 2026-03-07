import { IsArray, IsString } from 'class-validator'

export class ReorderAttributeDto {
	@IsArray()
	@IsString({ each: true })
	ids!: string[]
}
