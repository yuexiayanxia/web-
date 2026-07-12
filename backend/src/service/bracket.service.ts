import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from '../entity/match.entity';

@Provide()
export class BracketService {
  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  async getBracket(tournamentId: number) {
    const knockoutStages = ['round32', 'round16', 'quarterfinal', 'semifinal', 'thirdPlace', 'final'];
    const matches = await this.matchModel.find({
      where: { tournamentId, stage: knockoutStages as any },
      relations: ['homeTeam', 'awayTeam'],
      order: { matchDate: 'ASC' },
    });

    const bracket: Record<string, any> = {};
    for (const stage of knockoutStages) {
      bracket[stage] = matches.filter(m => m.stage === stage);
    }
    return bracket;
  }
}
