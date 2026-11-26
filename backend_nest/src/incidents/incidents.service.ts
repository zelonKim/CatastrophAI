import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateIncidentDto } from './dto/update-incident.dto';
import { PrismaService } from 'prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class IncidentService {
  constructor(private readonly prisma: PrismaService) {}

  // AI 사고 제보 작성
  async createIncident(userId: string, dto: CreateIncidentDto) {
    return await this.prisma.incident.create({
      data: {
        title: dto.title,
        summary: dto.summary,
        detail: dto.detail,
        category: dto.category,
        occurredAt: new Date(dto.occurredAt),
        country: dto.country,
        impactScale: dto.impactScale,
        sourceUrl: dto.sourceUrl,
        authorId: userId,
      },
      include: {
        author: {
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

  //  전체 AI 사고 목록 조회
  async getAllIncidents() {
    return await this.prisma.incident.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            nickname: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: { comments: true },
        },
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 특정 AI 사고 상세 조회
  async getIncidentById(incidentId: string) {
    const incident = await this.prisma.incident.findUnique({
      where: { id: incidentId },
      include: {
        author: {
          select: {
            id: true,
            nickname: true,
            avatarUrl: true,
            country: true,
            email: true,
          },
        },
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            author: {
              select: {
                id: true,
                nickname: true,
                avatarUrl: true,
                country: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!incident) {
      throw new NotFoundException('Incident not found.');
    }

    return incident;
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  //  AI 사고 제보 수정
  async updateIncident(
    userId: string,
    userRole: string,
    incidentId: string,
    dto: UpdateIncidentDto,
  ) {
    const incident = await this.prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!incident) {
      throw new NotFoundException('Incident not found.');
    }

    // 작성자가 아니고 관리자도 아니라면 수정 권한 없음
    if (incident.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You are not authorized to update this incident.',
      );
    }

    // 일반 유저는 status를 바꿀 수 없고, 관리자만 status 변경을 허용
    if (dto.status && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'Only administrators can change the incident status.',
      );
    }

    return await this.prisma.incident.update({
      where: { id: incidentId },
      data: {
        title: dto.title,
        summary: dto.summary,
        category: dto.category,
        occurredAt: dto.occurredAt ? new Date(dto.occurredAt) : undefined,
        country: dto.country,
        impactScale: dto.impactScale,
        sourceUrl: dto.sourceUrl,
        status: dto.status,
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // AI 사고 제보 삭제
  async deleteIncident(userId: string, userRole: string, incidentId: string) {
    const incident = await this.prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!incident) {
      throw new NotFoundException('Incident not found.');
    }

    if (incident.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You are not authorized to delete this incident.',
      );
    }

    return await this.prisma.incident.delete({
      where: { id: incidentId },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 댓글 작성
  async createComment(
    userId: string,
    incidentId: string,
    dto: CreateCommentDto,
  ) {
    const incident = await this.prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!incident) {
      throw new NotFoundException('Incident not found.');
    }

    return await this.prisma.incidentComment.create({
      data: {
        content: dto.content,
        incidentId,
        authorId: userId,
      },
      include: {
        author: {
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

  // 댓글 목록 조회
  async getCommentsById(incidentId: string) {
    const incident = await this.prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!incident) {
      throw new NotFoundException('Incident not found.');
    }

    return await this.prisma.incidentComment.findMany({
      where: { incidentId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        author: {
          select: {
            id: true,
            nickname: true,
            avatarUrl: true,
            country: true,
          },
        },
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 댓글 삭제
  async deleteComment(userId: string, userRole: string, commentId: string) {
    const comment = await this.prisma.incidentComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found.');
    }

    // 작성자가 아니고 관리자도 아니라면 권한 없음
    if (comment.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You are not authorized to delete this comment.',
      );
    }

    return await this.prisma.incidentComment.delete({
      where: { id: commentId },
    });
  }
}
