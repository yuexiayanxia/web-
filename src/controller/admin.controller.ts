import { Controller, Patch, Param, Body } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from '../entity/match.entity';
import { AuthMiddleware, AdminMiddleware } from '../middleware/auth.middleware';
import { BizError } from '../interface';

@Controller('/api/v1')
export class AdminController {
  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  @Patch('/matches/:id/result', { middleware: [AuthMiddleware, AdminMiddleware] })
  async updateResult(
    @Param('id') matchId: number,
    @Body() body: { homeScore: number; awayScore: number }
  ) {
    const match = await this.matchModel.findOne({ where: { id: matchId } });
    if (!match) throw new BizError('NOT_FOUND', '比赛不存在');

    match.homeScore = body.homeScore;
    match.awayScore = body.awayScore;
    match.status = 'completed';
    await this.matchModel.save(match);

    return { success: true, match };
  }
}
