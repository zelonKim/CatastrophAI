import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { PactService } from './pact.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { CreatePactDto } from './dto/create-pact.dto';

@Controller('pact')
export class PactController {
  constructor(private readonly pactService: PactService) {}

  // 모든 협정 조회하기
  @Get()
  async getAllPacts() {
    return await this.pactService.getAllPacts();
  }

  // 협정 생성하기
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN) 
  @Post()
  async createPact(@Body() dto: CreatePactDto) {
    const pact = await this.pactService.createPact(dto);
    return {
      message: 'Pact is created successfully.',
      pact,
    };
  }

  // 협정에 서명하기
  @UseGuards(JwtAuthGuard)
  @Post(':id/sign')
  async signPact(@GetUser('id') userId: string, @Param('id') pactId: string) {
    await this.pactService.signPact(userId, pactId);

    return {
      message: 'Successfully signed the Pact.',
    };
  }
}
