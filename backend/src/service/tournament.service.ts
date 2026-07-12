import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Tournament } from '../entity/tournament.entity';
import { TournamentTeam } from '../entity/tournament-team.entity';
import { BizError } from '../interface';

@Provide()
export class TournamentService {
  @InjectEntityModel(Tournament)
  tournamentModel: Repository<Tournament>;

  @InjectEntityModel(TournamentTeam)
  tournamentTeamModel: Repository<TournamentTeam>;

  async findAll() {
    return this.tournamentModel.find({ order: { year: 'DESC' } });
  }

  async findById(id: number) {
    const tournament = await this.tournamentModel.findOne({ where: { id } });
    if (!tournament) throw new BizError('NOT_FOUND', '赛事不存在');
    return tournament;
  }

  async findTeams(tournamentId: number) {
    const tournamentTeams = await this.tournamentTeamModel.find({
      where: { tournamentId },
      relations: ['team'],
    });
    return tournamentTeams.map(tt => ({
      ...tt.team,
      groupName: tt.groupName,
    }));
  }
}
