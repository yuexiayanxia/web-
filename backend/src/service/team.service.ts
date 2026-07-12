import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Team } from '../entity/team.entity';
import { TournamentTeam } from '../entity/tournament-team.entity';
import { BizError } from '../interface';

@Provide()
export class TeamService {
  @InjectEntityModel(Team)
  teamModel: Repository<Team>;

  @InjectEntityModel(TournamentTeam)
  tournamentTeamModel: Repository<TournamentTeam>;

  async findById(id: number) {
    const team = await this.teamModel.findOne({ where: { id } });
    if (!team) throw new BizError('NOT_FOUND', '球队不存在');

    const tournamentTeams = await this.tournamentTeamModel.find({
      where: { teamId: id },
      relations: ['tournament'],
    });

    return {
      ...team,
      tournaments: tournamentTeams.map(tt => ({
        id: tt.tournament.id,
        name: tt.tournament.name,
        year: tt.tournament.year,
        groupName: tt.groupName,
      })),
    };
  }
}
