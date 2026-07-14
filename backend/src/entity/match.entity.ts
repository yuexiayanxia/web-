import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Tournament } from './tournament.entity';
import { Team } from './team.entity';

@Entity('match')
export class Match {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'tournament_id', type: 'int' })
  tournamentId: number;

  @Column({ type: 'varchar', length: 20 })
  stage: 'group' | 'round32' | 'round16' | 'quarterfinal' | 'semifinal' | 'thirdPlace' | 'final';

  @Column({ name: 'group_name', type: 'varchar', length: 5, nullable: true })
  groupName: string;

  @Column({ name: 'home_team_id', type: 'int' })
  homeTeamId: number;

  @Column({ name: 'away_team_id', type: 'int' })
  awayTeamId: number;

  @Column({ name: 'match_date', type: 'datetime' })
  matchDate: Date;

  @Column({ type: 'varchar', length: 200 })
  venue: string;

  @Column({ type: 'varchar', length: 20 })
  status: 'scheduled' | 'ongoing' | 'completed';

  @Column({ name: 'home_score', type: 'int', nullable: true })
  homeScore: number;

  @Column({ name: 'away_score', type: 'int', nullable: true })
  awayScore: number;

  @Column({ name: 'bracket_position', type: 'int', nullable: true })
  bracketPosition: number;

  @ManyToOne(() => Tournament)
  @JoinColumn({ name: 'tournament_id' })
  tournament: Tournament;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'home_team_id' })
  homeTeam: Team;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'away_team_id' })
  awayTeam: Team;
}
