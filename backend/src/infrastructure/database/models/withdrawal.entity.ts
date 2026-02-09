import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { WithdrawalMethod } from './withdrawal-method.entity';

export enum WithdrawalStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('withdrawals')
@Index(['userId', 'createdAt'])
@Index(['userId', 'amount', 'createdAt'])
export class Withdrawal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'withdrawal_method_id' })
  withdrawalMethodId: string;

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column({
    type: 'enum',
    enum: WithdrawalStatus,
    default: WithdrawalStatus.PENDING,
  })
  status: WithdrawalStatus;

  @Column({ name: 'processing_days', default: 3 })
  processingDays: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date | null;

  @ManyToOne(() => User, (user) => user.withdrawals)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => WithdrawalMethod, (method) => method.withdrawals)
  @JoinColumn({ name: 'withdrawal_method_id' })
  withdrawalMethod: WithdrawalMethod;
}
