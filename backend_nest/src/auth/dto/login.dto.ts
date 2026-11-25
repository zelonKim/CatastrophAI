import { IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Enter an Email' })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'Enter a password' })
  password!: string;
}
