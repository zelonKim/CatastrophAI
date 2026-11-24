// src/incident/incident.controller.ts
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
import { IncidentService } from './incidents.service';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateIncidentDto } from './dto/update-incident.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('incidents')
export class IncidentController {
  constructor(private readonly incidentService: IncidentService) {}

  // AI 사고 제보 작성
  @UseGuards(JwtAuthGuard)
  @Post()
  async createIncident(
    @GetUser('id') userId: string,
    @Body() dto: CreateIncidentDto,
  ) {
    const incident = await this.incidentService.createIncident(userId, dto);
    return {
      message: 'Incident reported successfully.',
      incident,
    };
  }

  // 전체 AI 사고 목록 조회
  @Get()
  async getAllIncidents() {
    return await this.incidentService.getAllIncidents();
  }

  // 특정 AI 사고 상세 조회
  @Get(':id')
  async getIncidentById(@Param('id') incidentId: string) {
    return await this.incidentService.getIncidentById(incidentId);
  }

  // AI 사고 제보 수정
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updateIncident(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: string,
    @Param('id') incidentId: string,
    @Body() dto: UpdateIncidentDto,
  ) {
    const incident = await this.incidentService.updateIncident(
      userId,
      userRole,
      incidentId,
      dto,
    );
    return {
      message: 'Incident updated successfully.',
      incident,
    };
  }

  // AI 사고 제보 삭제
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteIncident(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: string,
    @Param('id') incidentId: string,
  ) {
    await this.incidentService.deleteIncident(userId, userRole, incidentId);
    return {
      message: 'Incident deleted successfully.',
    };
  }


  // 댓글 작성
  @UseGuards(JwtAuthGuard)
  @Post(':id/comment')
  async createIncidentComment(
    @GetUser('id') userId: string,
    @Param('id') incidentId: string,
    @Body() dto: CreateCommentDto, 
  ) {
    const comment = await this.incidentService.createComment(
      userId,
      incidentId,
      dto,
    );
    return {
      message: 'Comment created successfully.',
      comment,
    };
  }

  // 댓글 목록 조회 
  @Get(':id/comments')
  async getCommentsById(@Param('id') incidentId: string) {
    return await this.incidentService.getCommentsById(incidentId);
  }

  // 댓글 삭제 
  @UseGuards(JwtAuthGuard)
  @Delete('comment/:id')
  async deleteIncidentComment(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: string,
    @Param('id') commentId: string,
  ) {
    await this.incidentService.deleteComment(
      userId,
      userRole,
      commentId,
    );
    return {
      message: 'Comment deleted successfully.',
    };
  }
}
