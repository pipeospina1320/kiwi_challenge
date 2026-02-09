import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { Withdrawal } from './withdrawal.entity';

@Entity('withdrawal_methods')
export class WithdrawalMethod {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'account_number' })
  accountNumber: string;

  @Column()
  name: string;

  @Column()
  type: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.withdrawalMethods)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => Withdrawal, (withdrawal) => withdrawal.withdrawalMethod)
  withdrawals: Withdrawal[];
}
