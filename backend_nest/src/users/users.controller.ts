import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  UseGuards,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Param,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';
import 'multer';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UpdateUserDeactivatedDto } from './dto/update-user-deactivated.dto';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 내 정보 조회
  @Get('me')
  async getMyProfile(@GetUser('id') userId: string) {
    return await this.usersService.getMyProfile(userId);
  }

  // 내 상세 정보 조회
  @Get('me/detail')
  async getMyProfileDetail(@GetUser('id') userId: string) {
    return await this.usersService.getMyProfileDetail(userId);
  }

  // 내 프로필 수정
  @Patch('me')
  async updateMyProfile(
    @GetUser('id') userId: string,
    @Body() dto: UpdateUserDto,
  ) {
    const user = await this.usersService.updateMyProfile(userId, dto);
    return {
      message: 'User profile updated successfully.',
      user,
    };
  }

  // 회원 탈퇴
  @Delete('me')
  async deleteMyAccount(@GetUser('id') userId: string) {
    await this.usersService.deleteMyAccount(userId);
    return {
      message: 'Account deleted successfully.',
    };
  }

  // 이미지 업로드
  @Post('image')
  @UseInterceptors(FileInterceptor('image'))
  async uploadImage(
    @GetUser('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('no image file');
    }

    const imageUrl = await this.usersService.uploadImage(userId, file);

    return {
      success: true,
      imageUrl,
    };
  }

  // 전체 유저 조회 (관리자 전용)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('all')
  async getAllUsers() {
    return await this.usersService.getAllUsers();
  }

  // 회원 비활성화 상태변경 (관리자 전용)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id/deactivated')
  async updateUserDeactivated(
    @Param('id') userId: string,
    @Body() dto: UpdateUserDeactivatedDto,
  ) {
    return await this.usersService.updateUserDeactivated(userId, dto);
  }
}
