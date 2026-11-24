import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateReportDto {
  @IsUUID()
  @IsNotEmpty()
  targetId!: string; 

  @IsString()
  @IsNotEmpty()
  reason!: string; 

  @IsString()
  @IsOptional()
  detail?: string; 
}
