import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class CreatePactDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(300, { message: 'Title must be at most 300 characters' })
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(3000, { message: 'Statement must be at most 3000 characters.' })
  statement!: string;
}