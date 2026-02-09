import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import {
  USER_REPOSITORY,
  IUserRepository,
} from '../../domain/repositories/user.repository';
import {
  TRANSACTION_REPOSITORY,
  ITransactionRepository,
} from '../../domain/repositories/transaction.repository';
import {
  WITHDRAWAL_METHOD_REPOSITORY,
  IWithdrawalMethodRepository,
} from '../../domain/repositories/withdrawal-method.repository';
import {
  WITHDRAWAL_REPOSITORY,
  IWithdrawalRepository,
} from '../../domain/repositories/withdrawal.repository';
import {
  Transaction,
  TransactionType,
} from '../../infrastructure/database/models/transaction.entity';
import {
  Withdrawal,
  WithdrawalStatus,
} from '../../infrastructure/database/models/withdrawal.entity';

@Injectable()
export class RewardsService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepository: ITransactionRepository,
    @Inject(WITHDRAWAL_METHOD_REPOSITORY)
    private readonly withdrawalMethodRepository: IWithdrawalMethodRepository,
    @Inject(WITHDRAWAL_REPOSITORY)
    private readonly withdrawalRepository: IWithdrawalRepository,
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
  ) {}

  async getBalance(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return {
      balance: Number(user.balance),
      currency: 'USD',
    };
  }

  async getTransactions(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const transactions = await this.transactionRepository.findByUserId(userId);

    const groupMap = new Map<
      string,
      { month: string; label: string; transactions: any[] }
    >();

    for (const tx of transactions) {
      const date = new Date(tx.createdAt);
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const monthKey = `${year}-${month}`;

      if (!groupMap.has(monthKey)) {
        const rawLabel = new Intl.DateTimeFormat('es', {
          month: 'long',
          year: 'numeric',
        }).format(date);
        const label = rawLabel.replace(' de ', ' ');
        groupMap.set(monthKey, {
          month: monthKey,
          label: label.charAt(0).toUpperCase() + label.slice(1),
          transactions: [],
        });
      }

      groupMap.get(monthKey)!.transactions.push({
        id: tx.id,
        type: tx.type,
        description: tx.description,
        amount: Number(tx.amount),
        date: tx.createdAt.toISOString(),
      });
    }

    return { groups: Array.from(groupMap.values()) };
  }

  async getWithdrawalMethods(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const methods =
      await this.withdrawalMethodRepository.findActiveByUserId(userId);

    return {
      methods: methods.map((m) => ({
        id: m.id,
        name: m.name,
        type: m.type,
      })),
    };
  }

  async createWithdrawal(userId: string, withdrawalMethodId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (Number(user.balance) <= 0) {
      throw new BadRequestException('Insufficient balance for withdrawal');
    }

    const method = await this.withdrawalMethodRepository.findOneByIdAndUserId(
      withdrawalMethodId,
      userId,
    );
    if (!method) {
      throw new NotFoundException('Withdrawal method not found');
    }

    // Check cooldown
    const cooldownMinutes =
      this.configService.get<number>('app.withdrawalCooldownMinutes') || 5;
    const cooldownDate = new Date(Date.now() - cooldownMinutes * 60 * 1000);

    const recentWithdrawal =
      await this.withdrawalRepository.findRecentByUserIdAndAmount(
        userId,
        Number(user.balance),
        cooldownDate,
      );

    if (recentWithdrawal) {
      throw new HttpException(
        {
          statusCode: 429,
          message:
            'Debes esperar unos minutos antes de realizar otro retiro con el mismo monto',
          error: 'Too Many Requests',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const amount = Number(user.balance);
    const processingDays =
      this.configService.get<number>('app.withdrawalProcessingDays') || 3;

    // Atomic transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Deduct balance
      user.balance = 0;
      await queryRunner.manager.save(user);

      // Create withdrawal record
      const withdrawal = queryRunner.manager.create(Withdrawal, {
        userId,
        withdrawalMethodId,
        amount,
        status: WithdrawalStatus.PROCESSING,
        processingDays,
      });
      const savedWithdrawal = await queryRunner.manager.save(withdrawal);

      // Create transaction record
      const transaction = queryRunner.manager.create(Transaction, {
        userId,
        type:
          method.type === 'bank_account'
            ? TransactionType.BANK_WITHDRAWAL
            : TransactionType.ATH_MOVIL_WITHDRAWAL,
        amount: -amount,
        description: 'Retiro a cuenta',
      });
      await queryRunner.manager.save(transaction);

      await queryRunner.commitTransaction();

      return {
        id: savedWithdrawal.id,
        amount,
        status: WithdrawalStatus.PROCESSING,
        withdrawalMethod: {
          name: method.name,
          type: method.type,
        },
        processingDays,
        createdAt:
          savedWithdrawal.createdAt?.toISOString() || new Date().toISOString(),
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
