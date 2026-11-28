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
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { PostService } from './posts.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('posts')
export class PostController {
  constructor(private readonly postService: PostService) {}

  // 게시글 생성
  @UseGuards(JwtAuthGuard)
  @Post()
  async createPost(@GetUser('id') userId: string, @Body() dto: CreatePostDto) {
    const post = await this.postService.createPost(userId, dto);
    return {
      message: 'Post is created successfully.',
      post,
    };
  }

  // 게시글 전체 조회
  @Get()
  async getAllPosts() {
    return await this.postService.getAllPosts();
  }

  // 게시글 단건 조회
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getPostById(
    @GetUser('id') userId: string,
    @Param('id') postId: string,
  ) {
    return await this.postService.getPostById(userId, postId);
  }

  // 게시글 수정
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updatePost(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: string,
    @Param('id') postId: string,
    @Body() dto: UpdatePostDto,
  ) {
    const post = await this.postService.updatePost(
      userId,
      userRole,
      postId,
      dto,
    );
    return {
      message: 'Post updated successfully.',
      post,
    };
  }

  // 게시글 삭제
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deletePost(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: string,
    @Param('id') postId: string,
  ) {
    await this.postService.deletePost(userId, userRole, postId);
    return {
      message: 'Post deleted successfully.',
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/upvote')
  async toggleUpvote(
    @GetUser('id') userId: string,
    @Param('id') postId: string,
  ) {
    return await this.postService.toggleUpvote(userId, postId);
  }

  // 댓글 생성
  @UseGuards(JwtAuthGuard)
  @Post(':id/comment')
  async createComment(
    @GetUser('id') userId: string,
    @Param('id') postId: string,
    @Body() dto: CreateCommentDto,
  ) {
    const comment = await this.postService.createComment(userId, postId, dto);
    return {
      message: 'Comment created successfully.',
      comment,
    };
  }

  // 댓글 목록 조회
  @Get(':id/comments')
  async getCommentsById(@Param('id') postId: string) {
    return await this.postService.getCommentsById(postId);
  }

  // 댓글 삭제
  @UseGuards(JwtAuthGuard)
  @Delete('comment/:id')
  async deleteComment(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: string,
    @Param('id') commentId: string,
  ) {
    await this.postService.deleteComment(userId, userRole, commentId);
    return {
      message: 'Comment deleted successfully.',
    };
  }
}
