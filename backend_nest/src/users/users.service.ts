import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // 내 정보 조회
  async getMyProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatarUrl: true,
        bio: true,
        country: true,
        language: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    return user;
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 내 프로필 수정
  async updateMyProfile(userId: string, dto: UpdateUserDto) {
    if (dto.nickname) {
      const existingUser = await this.prisma.user.findUnique({
        where: { nickname: dto.nickname },
      });

      if (existingUser && existingUser.id !== userId) {
        throw new ConflictException('This nickname is already in use.');
      }
    }

    return await this.prisma.user.update({
      where: { id: userId },
      data: {
        nickname: dto.nickname,
        avatarUrl: dto.avatarUrl,
        bio: dto.bio,
        country: dto.country,
        language: dto.language,
      },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatarUrl: true,
        bio: true,
        country: true,
        language: true,
        role: true,
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 회원 탈퇴
  async deleteMyAccount(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    return await this.prisma.user.delete({
      where: { id: userId },
    });
  }
}
