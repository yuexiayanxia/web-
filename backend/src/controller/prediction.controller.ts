import { Controller, Post, Get, Del, Param, Body, Query, Inject, REQUEST_CTX_KEY } from '@midwayjs/core';
import { PredictionService } from '../service/prediction.service';
import { AuthMiddleware } from '../middleware/auth.middleware';

@Controller('/api/v1')
export class PredictionController {
  @Inject()
  predictionService: PredictionService;

  @Inject(REQUEST_CTX_KEY)
  ctx: any;

  @Post('/matches/:id/predictions', { middleware: [AuthMiddleware] })
  async createOrUpdate(
    @Param('id') matchId: number,
    @Body() body: { homeScore: number; awayScore: number },
  ) {
    return this.predictionService.createOrUpdate(
      this.ctx.user.userId,
      matchId,
      body.homeScore,
      body.awayScore
    );
  }

  @Get('/matches/:matchId/predictions', { middleware: [AuthMiddleware] })
  async findByMatch(@Param('matchId') matchId: number) {
    const prediction = await this.predictionService.findByMatch(this.ctx.user.userId, matchId);
    // MidwayJS treats null return as 404; explicitly serialize null to JSON
    this.ctx.type = 'application/json';
    this.ctx.body = JSON.stringify(prediction ?? null);
    this.ctx.status = 200;
  }

  @Get('/predictions', { middleware: [AuthMiddleware] })
  async findByUser(@Query('tournamentId') tournamentId?: number) {
    return this.predictionService.findByUser(this.ctx.user.userId, tournamentId ? Number(tournamentId) : undefined);
  }

  @Del('/matches/:id/predictions', { middleware: [AuthMiddleware] })
  async delete(@Param('id') matchId: number) {
    return this.predictionService.delete(this.ctx.user.userId, matchId);
  }
}
