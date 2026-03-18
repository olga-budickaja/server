import { IsArray, IsString } from 'class-validator'

export class DeleteValuesDto {
	@IsArray()
	@IsString({ each: true })
	valueIds!: string[]
}
