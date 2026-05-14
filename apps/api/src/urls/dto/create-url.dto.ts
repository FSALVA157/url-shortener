import {
  IsDateString,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
  Validate,
} from 'class-validator';
import { IsPrivateUrlConstraint } from '../../common/validators/is-private-url.validator';
import { NotReservedCodeConstraint } from '../../common/validators/not-reserved-code.validator';

export class CreateUrlDto {
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(2048)
  @Validate(IsPrivateUrlConstraint)
  destination_url: string;

  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(16)
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: 'custom_code must contain only alphanumeric characters, hyphens, or underscores',
  })
  @Validate(NotReservedCodeConstraint)
  custom_code?: string;

  @IsOptional()
  @IsDateString()
  expires_at?: string;
}
