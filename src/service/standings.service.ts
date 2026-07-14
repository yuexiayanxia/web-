import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from '../entity/match.entity';
import { TournamentTeam } from '../entity/tournament-team.entity';

@Provide()
export class StandingsService {
  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  @InjectEntityModel(TournamentTeam)
  tournamentTeamModel: Repository<TournamentTeam>;

  async getStandings(tournamentId: number, groupName?: string) {
    const where: any = { tournamentId };
    if (groupName) where.groupName = groupName;
    const tournamentTeams = await this.tournamentTeamModel.find({
      where,
      relations: ['team'],
    });

    const groups = new Map<string, typeof tournamentTeams>();
    for (const tt of tournamentTeams) {
      if (!groups.has(tt.groupName)) {
        groups.set(tt.groupName, []);
      }
      groups.get(tt.groupName)!.push(tt);
    }

    const result = [];
    for (const [gName, teams] of groups) {
      const matches = await this.matchModel.find({
        where: { tournamentId, groupName: gName, stage: 'group', status: 'completed' },
        relations: ['homeTeam', 'awayTeam'],
      });

      const standings = teams.map(tt => {
        const teamId = tt.teamId;
        let played = 0, won = 0, drawn = 0, lost = 0, goalsFor = 0, goalsAgainst = 0;

        for (const match of matches) {
          if (match.homeTeamId === teamId) {
            played++;
            goalsFor += match.homeScore;
            goalsAgainst += match.awayScore;
            if (match.homeScore > match.awayScore) won++;
            else if (match.homeScore === match.awayScore) drawn++;
            else lost++;
          } else if (match.awayTeamId === teamId) {
            played++;
            goalsFor += match.awayScore;
            goalsAgainst += match.homeScore;
            if (match.awayScore > match.homeScore) won++;
            else if (match.awayScore === match.homeScore) drawn++;
            else lost++;
          }
        }

        const goalDifference = goalsFor - goalsAgainst;
        const points = won * 3 + drawn;

        return {
          teamId,
          teamName: tt.team.name,
          teamCode: tt.team.code,
          flagUrl: tt.team.flagUrl,
          played, won, drawn, lost, goalsFor, goalsAgainst, goalDifference, points,
        };
      });

      standings.sort((a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
      );

      result.push({ groupName: gName, standings });
    }

    return result;
  }
}
