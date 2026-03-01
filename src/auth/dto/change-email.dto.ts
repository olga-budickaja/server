import {
	IsEmail,
	IsOptional,
	IsString,
	Length,
	ValidateIf
} from 'class-validator'

export class ChangeEmailDto {
	@IsString()
	@IsEmail()
	email: string

	@IsString()
	@IsOptional()
	@Length(6, 6)
	@ValidateIf(o => o.pin !== undefined && o.pin !== '')
	public pin?: string
}
