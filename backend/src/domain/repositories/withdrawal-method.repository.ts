import { WithdrawalMethod } from '../../infrastructure/database/models/withdrawal-method.entity';

export abstract class IWithdrawalMethodRepository {
  abstract findActiveByUserId(userId: string): Promise<WithdrawalMethod[]>;
  abstract findOneByIdAndUserId(
    id: string,
    userId: string,
  ): Promise<WithdrawalMethod | null>;
}

export const WITHDRAWAL_METHOD_REPOSITORY = 'WITHDRAWAL_METHOD_REPOSITORY';
