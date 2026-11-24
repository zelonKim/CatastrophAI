import { IsOptional, IsString } from 'class-validator';

export class CreateChatMessageDto {
  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;
}
