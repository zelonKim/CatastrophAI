import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsDateString,
} from 'class-validator';

export class CreateIncidentDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  summary!: string;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsDateString()
  @IsNotEmpty()
  occurredAt!: string; 

  @IsString()
  @IsNotEmpty()
  country!: string;

  @IsString()
  @IsOptional()
  impactScale?: string;

  @IsString()
  @IsOptional()
  @IsUrl({}, { message: 'Source URL must be a valid URL.' })
  sourceUrl?: string;
}
