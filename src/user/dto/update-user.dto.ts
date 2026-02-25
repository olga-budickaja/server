import { IsEnum, IsOptional } from 'class-validator'
import { AuthDto } from 'src/auth/dto/auth.dto'
import { EnumLanguage, EnumUserRole } from 'src/generated/prisma/enums'

export class UpdateUserDto extends AuthDto {
	@IsEnum(EnumLanguage)
	language?: EnumLanguage

	@IsOptional()
	@IsEnum(EnumUserRole as object)
	role?: EnumUserRole
}
