import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
import { UpdateChatRoomDto } from './dto/update-chat-room.dto';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';
import { ChatsGateway } from './chats.gateway';

@Injectable()
export class ChatsService {
  constructor(
    private readonly prisma: PrismaService,
    private chatsGateway: ChatsGateway,
  ) {}

  //  채팅방 생성
  async createChatRoom(userId: string, dto: CreateChatRoomDto) {
    return await this.prisma.chatRoom.create({
      data: {
        title: dto.title,
        description: dto.description,
        hostId: userId,
      },
      include: {
        host: {
          select: {
            id: true,
            nickname: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 전체 채팅방 목록 조회
  async getAllChatRooms() {
    const rooms = await this.prisma.chatRoom.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        host: {
          select: {
            id: true,
            nickname: true,
            avatarUrl: true,
          },
        },
        // 가장 최근 메시지 1개 가져오기
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            sender: {
              select: {
                id: true,
                nickname: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return rooms.map((room) => {
      const lastMsg = room.messages[0];

      return {
        id: room.id,
        title: room.title,
        description: room.description,
        host: room.host,
        lastMessage: lastMsg
          ? {
              sender: lastMsg.sender?.nickname || 'Unknown',
              avatarUrl: lastMsg.sender?.avatarUrl,
              text: lastMsg.content || '',
              image: lastMsg.imageUrl || '',
              time: lastMsg.createdAt,
            }
          : null,
      };
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  //  특정 채팅방 상세 조회
  async getChatRoomById(roomId: string) {
    const chatRoom = await this.prisma.chatRoom.findUnique({
      where: { id: roomId },
      include: {
        host: {
          select: {
            id: true,
            nickname: true,
            avatarUrl: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 100, // 최근 메시지 100개 로드
          include: {
            sender: {
              select: {
                id: true,
                nickname: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    if (!chatRoom) {
      throw new NotFoundException('Chat room not found.');
    }

    return chatRoom;
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 채팅방 정보 수정
  async updateChatRoom(
    userId: string,
    userRole: string,
    roomId: string,
    dto: UpdateChatRoomDto,
  ) {
    const chatRoom = await this.prisma.chatRoom.findUnique({
      where: { id: roomId },
    });

    if (!chatRoom) {
      throw new NotFoundException('Chat room not found.');
    }

    // 방장이 아니고 관리자도 아니라면 수정 권한 없음
    if (chatRoom.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You are not authorized to update this chat room.',
      );
    }

    return await this.prisma.chatRoom.update({
      where: { id: roomId },
      data: {
        title: dto.title,
        description: dto.description,
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  //  채팅방 삭제
  async deleteChatRoom(userId: string, userRole: string, roomId: string) {
    const chatRoom = await this.prisma.chatRoom.findUnique({
      where: { id: roomId },
    });

    if (!chatRoom) {
      throw new NotFoundException('Chat room not found.');
    }

    // 방장이 아니고 관리자도 아니라면 삭제 권한 없음
    if (chatRoom.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You are not authorized to delete this chat room.',
      );
    }

    return await this.prisma.chatRoom.delete({
      where: { id: roomId },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 채팅 메시지 생성
  async createChatMessage(
    userId: string,
    roomId: string,
    dto: CreateChatMessageDto,
  ) {
    if (!dto.content && !dto.imageUrl) {
      throw new BadRequestException(
        'Either content or image must be provided.',
      );
    }

    const chatRoom = await this.prisma.chatRoom.findUnique({
      where: { id: roomId },
    });

    if (!chatRoom) {
      throw new NotFoundException('Chat room not found.');
    }

    const savedMessage = await this.prisma.chatMessage.create({
      data: {
        content: dto.content,
        imageUrl: dto.imageUrl,
        roomId,
        senderId: userId,
      },
      include: {
        sender: {
          select: {
            id: true,
            nickname: true,
            avatarUrl: true,
          },
        },
      },
    });

    this.chatsGateway.notifyNewMessage(roomId, savedMessage);

    return savedMessage;
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  //  채팅 메시지 삭제
  async deleteChatMessage(userId: string, userRole: string, messageId: string) {
    const message = await this.prisma.chatMessage.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found.');
    }

    if (message.senderId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You are not authorized to delete this message.',
      );
    }

    await this.prisma.chatMessage.delete({
      where: { id: messageId },
    });

    this.chatsGateway.notifyDeleteMessage(message.roomId, messageId);

    return { message: 'Message deleted successfully.' };
  }
}
