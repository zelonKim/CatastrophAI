import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateChatRoomDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50, { message: 'Chat room name must be at most 50 characters.' })
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255, { message: 'Description must be at most 255 characters.' })
  description!: string;
}
