import {
	IsOptional,
	IsString,
	Length,
	MinLength,
	ValidateIf
} from 'class-validator'

export class ChangePasswordDto {
	@MinLength(6)
	@IsString()
	oldPassword: string

	@MinLength(6)
	@IsString()
	newPassword: string

	@IsString()
	@IsOptional()
	@Length(6, 6)
	@ValidateIf(o => o.pin !== undefined && o.pin !== '')
	public pin?: string
}
