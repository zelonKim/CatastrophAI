import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
import { UpdateChatRoomDto } from './dto/update-chat-room.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';
import { ChatsService } from './chats.service';

@Controller('chats')
export class ChatsController {
  constructor(private readonly chatService: ChatsService) {}

  // 채팅방 생성
  @UseGuards(JwtAuthGuard)
  @Post('room')
  async createChatRoom(
    @GetUser('id') userId: string,
    @Body() dto: CreateChatRoomDto,
  ) {
    const chatRoom = await this.chatService.createChatRoom(userId, dto);
    return {
      message: 'Chat room created successfully.',
      chatRoom,
    };
  }

  // 전체 채팅방 목록 조회
  @Get('rooms')
  async getAllChatRooms() {
    return await this.chatService.getAllChatRooms();
  }

  // 특정 채팅방 상세 조회
  @Get('room/:id')
  async getChatRoomById(@Param('id') roomId: string) {
    return await this.chatService.getChatRoomById(roomId);
  }

  // 채팅방 정보 수정
  @UseGuards(JwtAuthGuard)
  @Patch('room/:id')
  async updateChatRoom(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: string,
    @Param('id') roomId: string,
    @Body() dto: UpdateChatRoomDto,
  ) {
    const chatRoom = await this.chatService.updateChatRoom(
      userId,
      userRole,
      roomId,
      dto,
    );
    return {
      message: 'Chat room updated successfully.',
      chatRoom,
    };
  }

  // 채팅방 삭제
  @UseGuards(JwtAuthGuard)
  @Delete('room/:id')
  async deleteChatRoom(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: string,
    @Param('id') roomId: string,
  ) {
    await this.chatService.deleteChatRoom(userId, userRole, roomId);
    return {
      message: 'Chat room deleted successfully.',
    };
  }

  // 채팅 메시지 생성
  @UseGuards(JwtAuthGuard)
  @Post(':roomId/message')
  async createChatMessage(
    @GetUser('id') userId: string,
    @Param('roomId') roomId: string,
    @Body() dto: CreateChatMessageDto,
  ) {
    const message = await this.chatService.createChatMessage(
      userId,
      roomId,
      dto,
    );
    return {
      message: 'Message sent successfully.',
      chatMessage: message,
    };
  }

  // 채팅 메시지 목록 조회
  @Get(':roomId/messages')
  async getMessagesByRoomId(@Param('roomId') roomId: string) {
    return await this.chatService.getMessagesByRoomId(roomId);
  }

  // 채팅 메시지 삭제
  @UseGuards(JwtAuthGuard)
  @Delete('message/:messageId')
  async deleteChatMessage(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: string,
    @Param('messageId') messageId: string,
  ) {
    await this.chatService.deleteChatMessage(userId, userRole, messageId);
    return {
      message: 'Message deleted successfully.',
    };
  }
}
