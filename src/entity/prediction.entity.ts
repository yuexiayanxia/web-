import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('prediction')
@Index('idx_prediction_user_match', ['userId', 'matchId'], { unique: true })
export class Prediction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ name: 'match_id', type: 'int' })
  matchId: number;

  @Column({ name: 'home_score', type: 'int' })
  homeScore: number;

  @Column({ name: 'away_score', type: 'int' })
  awayScore: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
