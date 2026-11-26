import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePactDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(99, { message: 'Title must be at most 99 characters' })
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(99, { message: 'Category must be at most 99 characters' })
  category!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(9999, { message: 'Statement must be at most 9999 characters.' })
  statement!: string;

  @IsInt({ message: 'Goal signature must be an integer.' })
  @Min(1, { message: 'Goal signature must be at least 1.' })
  @Max(8000000000, { message: 'Goal signature cannot exceed 8 billion.' })
  goal!: number;
}
