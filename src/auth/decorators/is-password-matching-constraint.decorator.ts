import {
	type ValidationArguments,
	ValidatorConstraint,
	type ValidatorConstraintInterface
} from 'class-validator'

import { NewPasswordDto } from '../recovery/dto/new-password.dto'

@ValidatorConstraint({ name: 'IsPasswordMatching', async: false })
export class IsPasswordMatchingConstraint implements ValidatorConstraintInterface {
	validate(passwordRepeat: string, args: ValidationArguments) {
		const object = args.object as NewPasswordDto

		return object.password === passwordRepeat
	}

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	defaultMessage(validationArguments?: ValidationArguments): string {
		return 'Passwords do not match'
	}
}
