import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Withdrawal } from '../database/models/withdrawal.entity';
import { IWithdrawalRepository } from '../../domain/repositories/withdrawal.repository';

@Injectable()
export class WithdrawalRepositoryImpl extends IWithdrawalRepository {
  constructor(
    @InjectRepository(Withdrawal)
    private readonly repo: Repository<Withdrawal>,
  ) {
    super();
  }

  async findRecentByUserIdAndAmount(
    userId: string,
    amount: number,
    sinceDate: Date,
  ): Promise<Withdrawal | null> {
    return this.repo.findOne({
      where: {
        userId,
        amount,
        createdAt: MoreThan(sinceDate),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async save(withdrawal: Withdrawal): Promise<Withdrawal> {
    return this.repo.save(withdrawal);
  }
}
