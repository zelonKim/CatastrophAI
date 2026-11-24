import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 내 정보 조회
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMyProfile(@GetUser('id') userId: string) {
    const user = await this.usersService.getMyProfile(userId);
    return {
      message: 'User profile retrieved successfully.',
      user,
    };
  }

  // 내 프로필 수정
  @UseGuards(JwtAuthGuard)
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
  @UseGuards(JwtAuthGuard)
  @Delete('me')
  async deleteMyAccount(@GetUser('id') userId: string) {
    await this.usersService.deleteMyAccount(userId);
    return {
      message: 'Account deleted successfully.',
    };
  }
}
