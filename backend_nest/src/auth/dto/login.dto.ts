import { IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Please Enter an Email' })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'Please Enter a password' })
  password!: string;
}
