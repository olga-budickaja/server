import { IsArray, IsString } from 'class-validator'

export class ReorderMediaDto {
	@IsArray()
	@IsString({ each: true })
	ids!: string[]

	@IsString()
	objectId!: string
}
