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
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { signs: true }, // 각 Pact에 몇 명이 서명했는지 카운트
        },
      },
    });

    return pacts.map((pact) => ({
      id: pact.id,
      title: pact.title,
      category: pact.category,
      statement: pact.statement,
      goal: pact.goal,
      createdAt: pact.createdAt,
      signCount: pact._count.signs,
    }));
  }

  //////////////////////////////////////////////////////////////////////////

  async getPactDetail(pactId: string) {
    const pact = await this.prisma.pact.findUnique({
      where: { id: pactId },
      include: {
        _count: {
          select: { signs: true },
        },
        signs: {
          take: 20,
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            id: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                nickname: true,
                avatarUrl: true,
                country: true,
              },
            },
          },
        },
      },
    });

    if (!pact) {
      throw new NotFoundException('Pact not found.');
    }

    return {
      id: pact.id,
      title: pact.title,
      statement: pact.statement,
      category: pact.category,
      goal: pact.goal,
      createdAt: pact.createdAt,
      signCount: pact._count.signs,
      recentSigners: pact.signs.map((sign) => ({
        signId: sign.id,
        signedAt: sign.createdAt,
        userId: sign.user.id,
        nickname: sign.user.nickname,
        avatarUrl: sign.user.avatarUrl,
        country: sign.user.country,
      })),
    };
  }

  //////////////////////////////////////////////////////////////////////////

  // 협정 생성하기
  async createPact(dto: CreatePactDto) {
    return await this.prisma.pact.create({
      data: {
        title: dto.title,
        category: dto.category,
        statement: dto.statement,
        goal: dto.goal,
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

  // 협정 삭제하기
  async deletePact(pactId: string) {
    const existPact = await this.prisma.pact.findUnique({
      where: { id: pactId },
    });

    if (!existPact) {
      throw new NotFoundException('Pact not found.');
    }

    return await this.prisma.pact.delete({
      where: { id: pactId },
    });
  }
}
