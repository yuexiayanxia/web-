import { Controller, Post, Del, Get, Param, Inject, REQUEST_CTX_KEY } from '@midwayjs/core';
import { FavoriteService } from '../service/favorite.service';
import { AuthMiddleware } from '../middleware/auth.middleware';

@Controller('/api/v1')
export class FavoriteController {
  @Inject()
  favoriteService: FavoriteService;

  @Inject(REQUEST_CTX_KEY)
  ctx: any;

  @Post('/matches/:id/favorite', { middleware: [AuthMiddleware] })
  async add(@Param('id') matchId: number) {
    return this.favoriteService.add(this.ctx.user.userId, matchId);
  }

  @Del('/matches/:id/favorite', { middleware: [AuthMiddleware] })
  async remove(@Param('id') matchId: number) {
    return this.favoriteService.remove(this.ctx.user.userId, matchId);
  }

  @Get('/favorites', { middleware: [AuthMiddleware] })
  async findByUser() {
    return this.favoriteService.findByUser(this.ctx.user.userId);
  }
}
