import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { R2_CLIENT } from 'utils/r2.provider';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import type { Express } from 'express';
import 'multer';
import { UpdateUserDeactivatedDto } from './dto/update-user-deactivated.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(R2_CLIENT) private readonly s3Client: S3Client,
  ) {}

  // 내 정보 조회
  async getMyProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatarUrl: true,
        country: true,
        role: true,
        privacyAgreedAt: true,
        termsAgreedAt: true,
        deactivated: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    return user;
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 내 상세 정보 조회
  async getMyProfileDetail(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatarUrl: true,
        bio: true,
        country: true,
        role: true,
        deactivated: true,
        createdAt: true,
        posts: {
          select: {
            id: true,
            title: true,
            createdAt: true,
            _count: {
              select: {
                upvotes: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        incidents: {
          select: {
            id: true,
            title: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        chatRoomHost: {
          select: {
            id: true,
            title: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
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
        country: dto.country,
        avatarUrl: dto.avatarUrl,
        bio: dto.bio,
        termsAgreedAt: dto.termsAgreedAt
          ? new Date(dto.termsAgreedAt)
          : undefined,
        privacyAgreedAt: dto.privacyAgreedAt
          ? new Date(dto.privacyAgreedAt)
          : undefined,
      },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatarUrl: true,
        bio: true,
        country: true,
        role: true,
        termsAgreedAt: true,
        privacyAgreedAt: true,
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

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 이미지 업로드
  async uploadImage(
    userId: string,
    file: Express.Multer.File,
  ): Promise<string> {
    const fileExtension = file.originalname.split('.').pop() || 'jpg';
    const fileName = `${userId}-${Date.now()}.${fileExtension}`;

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME,
          Key: fileName,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );
      return `${process.env.R2_PUBLIC_URL}/${fileName}`;
    } catch (error) {
      console.error('R2 Upload Error:', error);
      throw new InternalServerErrorException('error in uploading image');
    }
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 전체 유저 조회 (관리자 전용)
  async getAllUsers() {
    return await this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        nickname: true,
        avatarUrl: true,
        country: true,
        provider: true,
        role: true,
        deactivated: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 회원 비활성화 상태변경 (관리자 전용)
  async updateUserDeactivated(userId: string, dto: UpdateUserDeactivatedDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, deactivated: true },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        deactivated: dto.deactivated,
      },
      select: {
        id: true,
        email: true,
        nickname: true,
        role: true,
        deactivated: true,
      },
    });

    return {
      message: `User account ${
        updatedUser.deactivated ? 'deactivated' : 'activated'
      } successfully.`,
      user: updatedUser,
    };
  }
}
