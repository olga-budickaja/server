import { IsEnum, IsOptional } from 'class-validator'
import { EnumUserRole } from 'generated/prisma/client'
import { AuthDto } from 'src/auth/dto/auth.dto'

export class UpdateUserDto extends AuthDto {
	@IsOptional()
	@IsEnum(EnumUserRole as object)
	role?: EnumUserRole
}
