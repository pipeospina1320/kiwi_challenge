import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../database/models/transaction.entity';
import { ITransactionRepository } from '../../domain/repositories/transaction.repository';

@Injectable()
export class TransactionRepositoryImpl extends ITransactionRepository {
  constructor(
    @InjectRepository(Transaction)
    private readonly repo: Repository<Transaction>,
  ) {
    super();
  }

  async findByUserId(userId: string): Promise<Transaction[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async save(transaction: Transaction): Promise<Transaction> {
    return this.repo.save(transaction);
  }
}
