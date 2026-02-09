import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { RewardsService } from './rewards.service';
import { USER_REPOSITORY } from '../../domain/repositories/user.repository';
import { TRANSACTION_REPOSITORY } from '../../domain/repositories/transaction.repository';
import { WITHDRAWAL_METHOD_REPOSITORY } from '../../domain/repositories/withdrawal-method.repository';
import { WITHDRAWAL_REPOSITORY } from '../../domain/repositories/withdrawal.repository';
import { TransactionType } from '../../infrastructure/database/models/transaction.entity';
import { WithdrawalStatus } from '../../infrastructure/database/models/withdrawal.entity';

const TEST_USER_ID = 'e874b703-2de3-4704-89eb-8ad837c11ed3';
const METHOD_ID = 'c3d4e5f6-a7b8-9012-cdef-123456789012';

describe('RewardsService', () => {
  let service: RewardsService;
  let userRepo: Record<string, jest.Mock>;
  let transactionRepo: Record<string, jest.Mock>;
  let withdrawalMethodRepo: Record<string, jest.Mock>;
  let withdrawalRepo: Record<string, jest.Mock>;
  let configService: Record<string, jest.Mock>;
  let queryRunner: Record<string, any>;
  let dataSource: Record<string, jest.Mock>;

  beforeEach(async () => {
    userRepo = {
      findById: jest.fn(),
      save: jest.fn(),
    };
    transactionRepo = {
      findByUserId: jest.fn(),
      save: jest.fn(),
    };
    withdrawalMethodRepo = {
      findActiveByUserId: jest.fn(),
      findOneByIdAndUserId: jest.fn(),
    };
    withdrawalRepo = {
      findRecentByUserIdAndAmount: jest.fn(),
      save: jest.fn(),
    };
    configService = {
      get: jest.fn((key: string) => {
        if (key === 'app.withdrawalCooldownMinutes') return 5;
        if (key === 'app.withdrawalProcessingDays') return 3;
        return undefined;
      }),
    };

    queryRunner = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager: {
        save: jest
          .fn()
          .mockImplementation((entity) =>
            Promise.resolve({ ...entity, id: 'new-id', createdAt: new Date() }),
          ),
        create: jest.fn().mockImplementation((_cls, data) => data),
      },
    };
    dataSource = {
      createQueryRunner: jest.fn().mockReturnValue(queryRunner),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RewardsService,
        { provide: USER_REPOSITORY, useValue: userRepo },
        { provide: TRANSACTION_REPOSITORY, useValue: transactionRepo },
        {
          provide: WITHDRAWAL_METHOD_REPOSITORY,
          useValue: withdrawalMethodRepo,
        },
        { provide: WITHDRAWAL_REPOSITORY, useValue: withdrawalRepo },
        { provide: DataSource, useValue: dataSource },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<RewardsService>(RewardsService);
  });

  describe('getBalance', () => {
    it('should return balance and currency for a valid user', async () => {
      userRepo.findById.mockResolvedValue({ id: TEST_USER_ID, balance: 15.0 });

      const result = await service.getBalance(TEST_USER_ID);

      expect(result).toEqual({ balance: 15, currency: 'USD' });
      expect(userRepo.findById).toHaveBeenCalledWith(TEST_USER_ID);
    });

    it('should throw NotFoundException for invalid user', async () => {
      userRepo.findById.mockResolvedValue(null);

      await expect(service.getBalance('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getTransactions', () => {
    it('should return transactions grouped by month with Spanish labels', async () => {
      userRepo.findById.mockResolvedValue({ id: TEST_USER_ID });
      transactionRepo.findByUserId.mockResolvedValue([
        {
          id: 'tx-1',
          type: TransactionType.REFERRAL_BONUS,
          amount: 15.0,
          description: 'Bono de referido',
          createdAt: new Date('2025-09-18T00:00:00Z'),
        },
        {
          id: 'tx-2',
          type: TransactionType.BANK_WITHDRAWAL,
          amount: -15.0,
          description: 'Retiro a cuenta',
          createdAt: new Date('2025-09-20T00:00:00Z'),
        },
      ]);

      const result = await service.getTransactions(TEST_USER_ID);

      expect(result.groups).toHaveLength(1);
      expect(result.groups[0].month).toBe('2025-09');
      expect(result.groups[0].label).toMatch(/[Ss]eptiembre 2025/);
      expect(result.groups[0].transactions).toHaveLength(2);
    });

    it('should throw NotFoundException for invalid user', async () => {
      userRepo.findById.mockResolvedValue(null);

      await expect(service.getTransactions('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getWithdrawalMethods', () => {
    it('should return active withdrawal methods for a valid user', async () => {
      userRepo.findById.mockResolvedValue({ id: TEST_USER_ID });
      withdrawalMethodRepo.findActiveByUserId.mockResolvedValue([
        { id: METHOD_ID, name: 'Cuenta 1234', type: 'bank_account' },
      ]);

      const result = await service.getWithdrawalMethods(TEST_USER_ID);

      expect(result.methods).toHaveLength(1);
      expect(result.methods[0]).toEqual({
        id: METHOD_ID,
        name: 'Cuenta 1234',
        type: 'bank_account',
      });
    });

    it('should throw NotFoundException for invalid user', async () => {
      userRepo.findById.mockResolvedValue(null);

      await expect(service.getWithdrawalMethods('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('createWithdrawal', () => {
    const mockUser = { id: TEST_USER_ID, balance: 15.0 };
    const mockMethod = {
      id: METHOD_ID,
      name: 'Cuenta 1234',
      type: 'bank_account',
    };

    beforeEach(() => {
      userRepo.findById.mockResolvedValue({ ...mockUser });
      withdrawalMethodRepo.findOneByIdAndUserId.mockResolvedValue(mockMethod);
      withdrawalRepo.findRecentByUserIdAndAmount.mockResolvedValue(null);
    });

    it('should create withdrawal atomically and return response', async () => {
      const result = await service.createWithdrawal(TEST_USER_ID, METHOD_ID);

      expect(result.amount).toBe(15);
      expect(result.status).toBe(WithdrawalStatus.PROCESSING);
      expect(result.withdrawalMethod.name).toBe('Cuenta 1234');
      expect(result.processingDays).toBe(3);
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
      expect(queryRunner.release).toHaveBeenCalled();
    });

    it('should reject when balance is 0', async () => {
      userRepo.findById.mockResolvedValue({ id: TEST_USER_ID, balance: 0 });

      await expect(
        service.createWithdrawal(TEST_USER_ID, METHOD_ID),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject when withdrawal method not found', async () => {
      withdrawalMethodRepo.findOneByIdAndUserId.mockResolvedValue(null);

      await expect(
        service.createWithdrawal(TEST_USER_ID, METHOD_ID),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject with 429 when cooldown is active', async () => {
      withdrawalRepo.findRecentByUserIdAndAmount.mockResolvedValue({
        id: 'recent-withdrawal',
        amount: 15,
      });

      await expect(
        service.createWithdrawal(TEST_USER_ID, METHOD_ID),
      ).rejects.toThrow(HttpException);
    });

    it('should rollback on error', async () => {
      queryRunner.manager.save.mockRejectedValueOnce(new Error('DB error'));

      await expect(
        service.createWithdrawal(TEST_USER_ID, METHOD_ID),
      ).rejects.toThrow('DB error');
      expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(queryRunner.release).toHaveBeenCalled();
    });
  });
});
