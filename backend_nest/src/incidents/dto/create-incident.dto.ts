import { IncidentCategory } from '@prisma/client';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUrl,
  IsDateString,
  IsEnum,
  MaxLength,
} from 'class-validator';

export class CreateIncidentDto {
  @IsString({ message: 'Title must be a string.' })
  @IsNotEmpty({ message: 'Please enter an incident title.' })
  @MaxLength(99, { message: 'Title cannot exceed 99 characters' })
  title!: string;

  @IsString({ message: 'Summary must be a string.' })
  @IsNotEmpty({ message: 'Please enter the incident summary.' })
  @MaxLength(999, { message: 'Title cannot exceed 999 characters' })
  summary!: string;

  @IsString({ message: 'Detail must be a string.' })
  @IsNotEmpty({ message: 'Please enter the incident detail.' })
  @MaxLength(9999, { message: 'Title cannot exceed 9999 characters' })
  detail!: string;

  @IsEnum(IncidentCategory, { message: 'Invalid category.' })
  @IsNotEmpty({ message: 'Please specify the category.' })
  category!: IncidentCategory;

  @IsDateString(
    {},
    { message: 'Occurrence date must be a valid ISO date string.' },
  )
  @IsNotEmpty({ message: 'Please select the occurrence date.' })
  occurredAt!: string;

  @IsString({ message: 'Country must be a string.' })
  @IsNotEmpty({ message: 'Please specify the country.' })
  country!: string;

  @IsString({ message: 'Impact scale must be a string.' })
  @IsOptional()
  impactScale?: string;

  @IsString({ message: 'Source URL must be a string.' })
  @IsOptional()
  @IsUrl({}, { message: 'Source URL must be a valid URL.' })
  sourceUrl?: string;
}
