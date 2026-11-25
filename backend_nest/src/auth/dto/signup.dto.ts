import {
  IsNotEmpty,
  IsString,
  MinLength,
  Matches,
  IsBoolean,
  IsOptional,
  MaxLength,
  IsEmail,
} from 'class-validator';

export class SignupDto {
  @IsEmail({}, { message: 'Enter a valid email address.' })
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/, {
    message:
      'Password must be at least 8 characters and contain both letters and numbers.',
  })
  password!: string;

  @IsString()
  @IsNotEmpty()
  passwordConfirm!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2, { message: 'Nickname must be at least 2 characters.' })
  @MaxLength(20, { message: 'Nickname must be at most 20 characters.' })
  nickname!: string;

  @IsString()
  @IsNotEmpty()
  country!: string;

  @IsBoolean()
  @IsNotEmpty()
  isPrivacyAgreed!: boolean;

  @IsBoolean()
  @IsNotEmpty()
  isTermsAgreed!: boolean;

  @IsString()
  @IsOptional()
  provider?: string;

  @IsString()
  @IsOptional()
  providerId?: string;
}
