import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

// trims strings before they are validated; leaves null/undefined alone
const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

// letters from any alphabet, spaces, hyphens and apostrophes (Adébáyò, O'Neil, Anne-Marie)
const NAME_RE = /^[\p{L}][\p{L}\s'’-]*$/u;

/**
 * Only these fields can be changed through PATCH /profile.
 * Anything else in the request body (phoneNumber, email, balance...) is
 * stripped by the global ValidationPipe (whitelist: true).
 *
 * Send null or "" for address / city / state / dateOfBirth to clear them.
 */
export class UpdateProfileDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'First name cannot be empty' })
  @MaxLength(50, { message: 'First name is too long' })
  @Matches(NAME_RE, { message: 'First name can only contain letters, spaces, hyphens and apostrophes' })
  firstName?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Last name cannot be empty' })
  @MaxLength(50, { message: 'Last name is too long' })
  @Matches(NAME_RE, { message: 'Last name can only contain letters, spaces, hyphens and apostrophes' })
  lastName?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(200, { message: 'Address is too long' })
  address?: string | null;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(80, { message: 'City is too long' })
  city?: string | null;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(80, { message: 'State is too long' })
  state?: string | null;

  // YYYY-MM-DD, the format an <input type="date"> produces
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Date of birth must be in YYYY-MM-DD format' })
  dateOfBirth?: string | null;
}