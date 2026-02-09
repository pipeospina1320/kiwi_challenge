import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WithdrawalMethod } from '../database/models/withdrawal-method.entity';
import { IWithdrawalMethodRepository } from '../../domain/repositories/withdrawal-method.repository';

@Injectable()
export class WithdrawalMethodRepositoryImpl extends IWithdrawalMethodRepository {
  constructor(
    @InjectRepository(WithdrawalMethod)
    private readonly repo: Repository<WithdrawalMethod>,
  ) {
    super();
  }

  async findActiveByUserId(userId: string): Promise<WithdrawalMethod[]> {
    return this.repo.find({
      where: { userId, isActive: true },
    });
  }

  async findOneByIdAndUserId(id: string, userId: string): Promise<WithdrawalMethod | null> {
    return this.repo.findOne({
      where: { id, userId, isActive: true },
    });
  }
}
