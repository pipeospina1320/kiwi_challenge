import { Withdrawal } from '../../infrastructure/database/models/withdrawal.entity';

export abstract class IWithdrawalRepository {
  abstract findRecentByUserIdAndAmount(
    userId: string,
    amount: number,
    sinceDate: Date,
  ): Promise<Withdrawal | null>;
  abstract save(withdrawal: Withdrawal): Promise<Withdrawal>;
}

export const WITHDRAWAL_REPOSITORY = 'WITHDRAWAL_REPOSITORY';
