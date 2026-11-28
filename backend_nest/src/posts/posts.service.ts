import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PrismaService } from 'prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class PostService {
  constructor(private readonly prisma: PrismaService) {}

  // 게시글 생성
  async createPost(userId: string, dto: CreatePostDto) {
    return await this.prisma.post.create({
      data: {
        title: dto.title,
        content: dto.content,
        thumbnail: dto.thumbnail,
        externalUrl: dto.externalUrl,
        authorId: userId,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            nickname: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 전체 게시글 목록 조회
  async getAllPosts() {
    const posts = await this.prisma.post.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            nickname: true,
            avatarUrl: true,
            country: true,
          },
        },
        _count: {
          select: {
            upvotes: true,
          },
        },
      },
    });

    return posts.map(({ _count, ...post }) => ({
      ...post,
      upvoteCount: _count.upvotes,
    }));
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 특정 게시글 상세 조회
  async getPostById(userId: string, postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: {
          select: {
            id: true,
            nickname: true,
            avatarUrl: true,
            country: true,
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
                email: true,
              },
            },
          },
        },
        _count: {
          select: {
            upvotes: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found.');
    }

    const myUpvote = await this.prisma.postUpvote.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    const { _count, ...postRest } = post;

    return {
      ...postRest,
      upvoteCount: _count.upvotes,
      isUpvoteByMe: !!myUpvote,
    };
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  //  게시글 수정
  async updatePost(
    userId: string,
    userRole: string,
    postId: string,
    dto: UpdatePostDto,
  ) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found.');
    }

    if (post.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You are not authorized to update this post.',
      );
    }

    return await this.prisma.post.update({
      where: { id: postId },
      data: {
        title: dto.title,
        content: dto.content,
        thumbnail: dto.thumbnail,
        externalUrl: dto.externalUrl,
      },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  //  게시글 삭제
  async deletePost(userId: string, userRole: string, postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found.');
    }

    // 작성자가 아니고, 관리자도 아니라면 권한 없음
    if (post.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You are not authorized to delete this post.',
      );
    }

    return await this.prisma.post.delete({
      where: { id: postId },
    });
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  async toggleUpvote(userId: string, postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found.');
    }

    const existingUpvote = await this.prisma.postUpvote.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    let isUpvotedByMe = false;

    if (existingUpvote) {
      try {
        await this.prisma.postUpvote.delete({
          where: {
            id: existingUpvote.id,
          },
        });
        isUpvotedByMe = false;
      } catch (error: any) {
        // 동시 요청으로 인해 이미 삭제된 경우(P2025)는 에러로 처리하지 않고 취소 상태로 반영
        if (error.code !== 'P2025') {
          throw error;
        }
        isUpvotedByMe = false;
      }
    } else {
      try {
        await this.prisma.postUpvote.create({
          data: {
            postId,
            userId,
          },
        });
        isUpvotedByMe = true;
      } catch (error: any) {
        // 동시 요청으로 인해 이미 생성된 경우(P2002)는 삭제 처리로 전환
        if (error.code === 'P2002') {
          const overlapUpvote = await this.prisma.postUpvote.findUnique({
            where: { postId_userId: { postId, userId } },
          });
          if (overlapUpvote) {
            await this.prisma.postUpvote
              .delete({ where: { id: overlapUpvote.id } })
              .catch(() => {});
          }
          isUpvotedByMe = false;
        } else {
          throw error;
        }
      }
    }

    const upvoteCount = await this.prisma.postUpvote.count({
      where: { postId },
    });

    return {
      message: isUpvotedByMe ? 'Upvoted successfully.' : 'Upvote cancelled.',
      isUpvotedByMe,
      upvoteCount,
    };
  }

  ////////////////////////////////////////////////////////////////////////////////////////////

  // 댓글 생성
  async createComment(userId: string, postId: string, dto: CreateCommentDto) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found.');
    }

    return await this.prisma.postComment.create({
      data: {
        content: dto.content,
        postId,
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
  async getCommentsById(postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found.');
    }

    return await this.prisma.postComment.findMany({
      where: { postId },
      orderBy: { createdAt: 'desc' },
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

  // 댓글 삭제
  async deleteComment(userId: string, userRole: string, commentId: string) {
    const comment = await this.prisma.postComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found.');
    }

    // 작성자가 아니고, 관리자도 아니라면 권한 없음
    if (comment.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You are not authorized to delete this comment.',
      );
    }

    return await this.prisma.postComment.delete({
      where: { id: commentId },
    });
  }
}
