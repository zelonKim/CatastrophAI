import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreatePactDto } from './dto/create-pact.dto';

@Injectable()
export class PactService {
  constructor(private readonly prisma: PrismaService) {}

  // 모든 협정 조회하기
  async getAllPacts() {
    const pacts = await this.prisma.pact.findMany({
      orderBy: { serialNumber: 'asc' },
      include: {
        _count: {
          select: { signs: true }, // 각 Pact에 몇 명이 서명했는지 카운트
        },
      },
    });

    return pacts.map((pact) => ({
      id: pact.id,
      serialNumber: pact.serialNumber,
      title: pact.title,
      statement: pact.statement,
      createdAt: pact.createdAt,
      signCount: pact._count.signs,
    }));
  }

  //////////////////////////////////////////////////////////////////////////

  // 협정 생성하기
  async createPact(dto: CreatePactDto) {
    return await this.prisma.pact.create({
      data: {
        title: dto.title,
        statement: dto.statement,
      },
    });
  }

  //////////////////////////////////////////////////////////////////////////

  // 협정에 서명하기
  async signPact(userId: string, pactId: string) {
    const pact = await this.prisma.pact.findUnique({
      where: { id: pactId },
    });

    if (!pact) {
      throw new NotFoundException('Pact not found.');
    }

    const existingSign = await this.prisma.sign.findUnique({
      where: {
        userId_pactId: {
          userId,
          pactId,
        },
      },
    });

    if (existingSign) {
      throw new ConflictException('You have already signed this Pact.');
    }

    return await this.prisma.sign.create({
      data: {
        userId,
        pactId,
      },
    });
  }

  //////////////////////////////////////////////////////////////////////////



  
}
