import { EnumLanguage, EnumUserRole } from '@prisma/client'
import { IsEnum, IsOptional } from 'class-validator'
import { AuthDto } from 'src/auth/dto/auth.dto'

export class UpdateUserDto extends AuthDto {
	@IsEnum(EnumLanguage)
	language?: EnumLanguage

	@IsOptional()
	@IsEnum(EnumUserRole as object)
	role?: EnumUserRole
}
