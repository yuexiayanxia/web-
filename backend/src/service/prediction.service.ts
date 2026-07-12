import { Provide, Scope, ScopeEnum, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository, DataSource, QueryFailedError } from 'typeorm';
import { Prediction } from '../entity/prediction.entity';
import { Match } from '../entity/match.entity';
import { BizError } from '../interface';

@Provide()
@Scope(ScopeEnum.Request)
export class PredictionService {
  @InjectEntityModel(Prediction)
  predictionModel: Repository<Prediction>;

  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  @Inject()
  dataSource: DataSource;

  async createOrUpdate(userId: number, matchId: number, homeScore: number, awayScore: number) {
    return this.dataSource.transaction(async (manager) => {
      const match = await manager
        .createQueryBuilder(Match, 'm')
        .setLock('pessimistic_write')
        .where('m.id = :matchId', { matchId })
        .getOne();

      if (!match) {
        throw new BizError('NOT_FOUND', '比赛不存在');
      }

      if (match.status !== 'scheduled') {
        throw new BizError('PREDICTION_LOCKED', '比赛已开始，预测已锁定', { matchId, status: match.status });
      }

      try {
        await manager
          .createQueryBuilder()
          .insert()
          .into(Prediction)
          .values({ userId, matchId, homeScore, awayScore })
          .orUpdate(['home_score', 'away_score', 'updated_at'], ['user_id', 'match_id'])
          .execute();
      } catch (err) {
        if (err instanceof QueryFailedError && err.message.includes('UNIQUE')) {
          throw new BizError('DUPLICATE_PREDICTION', '预测已存在，请勿重复提交');
        }
        throw err;
      }

      const prediction = await manager.findOne(Prediction, {
        where: { userId, matchId },
      });
      return prediction;
    });
  }

  async findByMatch(userId: number, matchId: number) {
    return this.predictionModel.findOne({ where: { userId, matchId } });
  }

  async findByUser(userId: number, tournamentId?: number) {
    const qb = this.predictionModel.createQueryBuilder('p')
      .leftJoinAndSelect('p.match', 'm')
      .leftJoinAndSelect('m.homeTeam', 'ht')
      .leftJoinAndSelect('m.awayTeam', 'at')
      .where('p.user_id = :userId', { userId });

    if (tournamentId) {
      qb.andWhere('m.tournament_id = :tournamentId', { tournamentId });
    }

    return qb.getMany();
  }

  async delete(userId: number, matchId: number) {
    const match = await this.matchModel.findOne({ where: { id: matchId } });
    if (!match) throw new BizError('NOT_FOUND', '比赛不存在');
    if (match.status !== 'scheduled') {
      throw new BizError('PREDICTION_LOCKED', '比赛已开始，无法删除预测');
    }
    await this.predictionModel.delete({ userId, matchId });
    return { success: true };
  }
}
