import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ReportService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportStatusDto } from './dto/update-report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { GetUser } from '../auth/decorators/get-user.decorator';

@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  // 신고 생성
  @UseGuards(JwtAuthGuard)
  @Post()
  async createReport(
    @GetUser('id') reporterId: string,
    @Body() dto: CreateReportDto,
  ) {
    const report = await this.reportService.createReport(reporterId, dto);
    return {
      message: 'Report submitted successfully.',
      report,
    };
  }

  // [관리자 전용] 신고 조회
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get()
  async getAllReports() {
    return await this.reportService.getAllReports();
  }

  // [관리자 전용] 신고 상태 수정
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id/status')
  async updateReportStatus(
    @Param('id') reportId: string,
    @Body() dto: UpdateReportStatusDto,
  ) {
    const report = await this.reportService.updateReportStatus(reportId, dto);
    return {
      message: 'Report status updated successfully.',
      report,
    };
  }

  // [관리자 전용] 신고 삭제
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  async deleteReport(@Param('id') reportId: string) {
    await this.reportService.deleteReport(reportId);
    return {
      message: 'Report deleted successfully.',
    };
  }
}
