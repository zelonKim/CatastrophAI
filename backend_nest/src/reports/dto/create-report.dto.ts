import { IsNotEmpty,  IsString } from 'class-validator';

export class CreateReportDto {
  @IsString()
  @IsNotEmpty()
  nickname!: string;

  @IsString()
  @IsNotEmpty()
  reason!: string;

  @IsString()
  @IsNotEmpty()
  detail!: string;
}
