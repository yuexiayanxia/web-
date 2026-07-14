import { DataSource } from 'typeorm';
import { Tournament } from '../entity/tournament.entity';
import { Team } from '../entity/team.entity';
import { TournamentTeam } from '../entity/tournament-team.entity';
import { Match } from '../entity/match.entity';
import { User } from '../entity/user.entity';
import { seed2014 } from './seed-2014';
import { seed2018 } from './seed-2018';
import { seed2022 } from './seed-2022';
import { seed2026 } from './seed-2026';
import * as bcrypt from 'bcryptjs';
import { SeedData } from './seed-data';

export async function runSeed(dataSource: DataSource) {
  const tournamentRepo = dataSource.getRepository(Tournament);
  const teamRepo = dataSource.getRepository(Team);
  const tournamentTeamRepo = dataSource.getRepository(TournamentTeam);
  const matchRepo = dataSource.getRepository(Match);
  const userRepo = dataSource.getRepository(User);

  const existing = await tournamentRepo.count();
  if (existing > 0) {
    console.log('[Seed] 数据库已有数据，跳过种子化');
    return;
  }

  const allSeeds: SeedData[] = [seed2014, seed2018, seed2022, seed2026];
  const teamCodeMap = new Map<string, number>();

  for (const seed of allSeeds) {
    const tournament = tournamentRepo.create(seed.tournament);
    const savedTournament = await tournamentRepo.save(tournament);
    console.log(`[Seed] 赛事: ${savedTournament.name} (ID: ${savedTournament.id})`);

    for (const seedTeam of seed.teams) {
      if (!teamCodeMap.has(seedTeam.code)) {
        const team = teamRepo.create(seedTeam);
        const savedTeam = await teamRepo.save(team);
        teamCodeMap.set(seedTeam.code, savedTeam.id);
      }
    }

    for (const tt of seed.tournamentTeams) {
      const teamId = teamCodeMap.get(tt.teamCode);
      if (teamId) {
        const tournamentTeam = tournamentTeamRepo.create({
          tournamentId: savedTournament.id,
          teamId,
          groupName: tt.groupName,
        });
        await tournamentTeamRepo.save(tournamentTeam);
      }
    }

    for (const seedMatch of seed.matches) {
      const homeTeamId = teamCodeMap.get(seedMatch.homeTeamCode);
      const awayTeamId = teamCodeMap.get(seedMatch.awayTeamCode);
      if (homeTeamId && awayTeamId) {
        const match = matchRepo.create({
          tournamentId: savedTournament.id,
          stage: seedMatch.stage as any,
          groupName: seedMatch.groupName,
          homeTeamId,
          awayTeamId,
          matchDate: new Date(seedMatch.matchDate),
          venue: seedMatch.venue,
          status: seedMatch.status as any,
          homeScore: seedMatch.homeScore,
          awayScore: seedMatch.awayScore,
          bracketPosition: (seedMatch as any).bracketPosition ?? null,
        } as any);
        await matchRepo.save(match);
      }
    }

    console.log(`[Seed] ${seed.tournament.name}: ${seed.teams.length} 球队, ${seed.matches.length} 比赛`);
  }

  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123456';
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const admin = userRepo.create({
    username: adminUsername,
    email: 'admin@worldcup.com',
    passwordHash,
    role: 'admin',
  });
  await userRepo.save(admin);
  console.log(`[Seed] 管理员账户已创建: ${adminUsername}`);

  console.log('[Seed] 种子化完成');
}
