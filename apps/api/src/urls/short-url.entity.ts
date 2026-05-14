import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

@Entity('short_urls')
@Index(['userId', 'createdAt'])
export class ShortUrl {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'short_code', type: 'varchar', length: 16, unique: true })
  shortCode: string;

  @Column({ name: 'destination_url', type: 'varchar', length: 2048 })
  destinationUrl: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true, default: null })
  expiresAt: Date | null;

  @Column({ name: 'click_count', type: 'int', default: 0 })
  clickCount: number;
}
