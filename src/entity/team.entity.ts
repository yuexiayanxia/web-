import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('team')
export class Team {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 3 })
  code: string;

  @Column({ name: 'flag_url', type: 'varchar', length: 255, nullable: true })
  flagUrl: string;
}
