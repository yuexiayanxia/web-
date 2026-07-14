import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Match } from './match.entity';

@Entity('favorite')
@Index('idx_favorite_user_match', ['userId', 'matchId'], { unique: true })
export class Favorite {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ name: 'match_id', type: 'int' })
  matchId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Match)
  @JoinColumn({ name: 'match_id' })
  match: Match;
}
