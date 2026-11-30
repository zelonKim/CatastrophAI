import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportStatusDto } from './dto/update-report.dto';
import { ReportStatus } from '@prisma/client';

@Injectable()
export class ReportService {
  constructor(private readonly prisma: PrismaService) {}

  // 신고 생성
  async createReport(reporterId: string, dto: CreateReportDto) {
    //  닉네임으로 신고할 대상 유저 찾기
    const targetUser = await this.prisma.user.findUnique({
      where: { nickname: dto.nickname },
    });

    if (!targetUser) {
      throw new NotFoundException('The nickname to report was not found.');
    }

    // 자기 자신을 신고하는지 확인
    if (reporterId === targetUser.id) {
      throw new BadRequestException('You cannot report yourself.');
    }

    return await this.prisma.report.create({
      data: {
        reason: dto.reason,
        detail: dto.detail,
        targetId: targetUser.id,
        reporterId: reporterId,
        status: ReportStatus.PENDING,
      },
      include: {
        target: { select: { id: true, nickname: true, email: true } },
        reporter: { select: { id: true, nickname: true, email: true } },
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // [관리자 전용] 전체 신고 목록 조회
  async getAllReports() {
    return await this.prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        target: { select: { id: true, nickname: true, email: true } },
        reporter: { select: { id: true, nickname: true, email: true } },
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // [관리자 전용] 신고 상태 수정
  async updateReportStatus(reportId: string, dto: UpdateReportStatusDto) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new NotFoundException('Report not found.');
    }

    return await this.prisma.report.update({
      where: { id: reportId },
      data: {
        status: dto.status,
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // [관리자 전용] 신고 삭제
  async deleteReport(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new NotFoundException('Report not found.');
    }

    return await this.prisma.report.delete({
      where: { id: reportId },
    });
  }
}
