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
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';
import 'multer';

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
}
