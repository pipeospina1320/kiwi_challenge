import { Transaction } from '../../infrastructure/database/models/transaction.entity';

export abstract class ITransactionRepository {
  abstract findByUserId(userId: string): Promise<Transaction[]>;
  abstract save(transaction: Transaction): Promise<Transaction>;
}

export const TRANSACTION_REPOSITORY = 'TRANSACTION_REPOSITORY';
