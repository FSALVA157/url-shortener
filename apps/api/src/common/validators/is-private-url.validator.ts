import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';

@ValidatorConstraint({ name: 'isPrivateUrl', async: false })
export class IsPrivateUrlConstraint implements ValidatorConstraintInterface {
  validate(url: string): boolean {
    try {
      const { hostname } = new URL(url);
      const privatePatterns = [
        /^127\./,
        /^10\./,
        /^172\.(1[6-9]|2\d|3[01])\./,
        /^192\.168\./,
        /^localhost$/i,
        /^::1$/,
      ];
      return !privatePatterns.some(p => p.test(hostname));
    } catch {
      return false;
    }
  }

  defaultMessage(_args: ValidationArguments): string {
    return 'URL must not point to a private or loopback address';
  }
}

export function IsPrivateUrl(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPrivateUrlConstraint,
    });
  };
}
