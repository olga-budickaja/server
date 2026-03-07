import { IsArray, IsString } from 'class-validator'

export class ProductGroupDto {
	@IsArray()
	@IsString({ each: true })
	ids: string[]
}
