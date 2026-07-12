import { Controller, Get, Post, Del, Param, Body, Inject, REQUEST_CTX_KEY } from '@midwayjs/core';
import { CommentService } from '../service/comment.service';
import { AuthMiddleware } from '../middleware/auth.middleware';

@Controller('/api/v1')
export class CommentController {
  @Inject()
  commentService: CommentService;

  @Inject(REQUEST_CTX_KEY)
  ctx: any;

  @Get('/matches/:id/comments')
  async findByMatch(@Param('id') matchId: number) {
    return this.commentService.findByMatch(matchId);
  }

  @Post('/matches/:id/comments', { middleware: [AuthMiddleware] })
  async create(
    @Param('id') matchId: number,
    @Body() body: { content: string; parentId?: number },
  ) {
    return this.commentService.create(this.ctx.user.userId, matchId, body.content, body.parentId);
  }

  @Del('/comments/:id', { middleware: [AuthMiddleware] })
  async delete(@Param('id') commentId: number) {
    return this.commentService.delete(this.ctx.user.userId, commentId);
  }
}
