import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from '../entity/match.entity';
import { BizError } from '../interface';

@Provide()
export class MatchService {
  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  async findByTournament(tournamentId: number, stage?: string, group?: string) {
    const where: any = { tournamentId };
    if (stage) where.stage = stage;
    if (group) where.groupName = group;
    return this.matchModel.find({
      where,
      relations: ['homeTeam', 'awayTeam'],
      order: { matchDate: 'ASC' },
    });
  }

  async findById(id: number) {
    const match = await this.matchModel.findOne({
      where: { id },
      relations: ['homeTeam', 'awayTeam', 'tournament'],
    });
    if (!match) throw new BizError('NOT_FOUND', '比赛不存在');
    return match;
  }
}
