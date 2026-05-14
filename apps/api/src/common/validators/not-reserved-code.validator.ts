import { ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';
import { RESERVED_CODES } from '../constants/reserved-codes.constant';

@ValidatorConstraint({ name: 'notReservedCode', async: false })
export class NotReservedCodeConstraint implements ValidatorConstraintInterface {
  validate(value: string): boolean {
    return !RESERVED_CODES.includes(value?.toLowerCase());
  }
  defaultMessage(_args: ValidationArguments): string {
    return 'This code is reserved and cannot be used';
  }
}
