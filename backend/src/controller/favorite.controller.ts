import { Controller, Post, Del, Get, Param, Inject, REQUEST_CTX_KEY } from '@midwayjs/core';
import { FavoriteService } from '../service/favorite.service';
import { AuthMiddleware } from '../middleware/auth.middleware';

@Controller('/api/v1')
export class FavoriteController {
  @Inject()
  favoriteService: FavoriteService;

  @Inject(REQUEST_CTX_KEY)
  ctx: any;

  @Post('/teams/:id/favorite', { middleware: [AuthMiddleware] })
  async add(@Param('id') teamId: number) {
    return this.favoriteService.add(this.ctx.user.userId, teamId);
  }

  @Del('/teams/:id/favorite', { middleware: [AuthMiddleware] })
  async remove(@Param('id') teamId: number) {
    return this.favoriteService.remove(this.ctx.user.userId, teamId);
  }

  @Get('/favorites', { middleware: [AuthMiddleware] })
  async findByUser() {
    return this.favoriteService.findByUser(this.ctx.user.userId);
  }
}
