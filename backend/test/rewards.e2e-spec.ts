import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { RewardsModule } from '../src/application/rewards.module';
import { User } from '../src/infrastructure/database/models/user.entity';
import { Transaction, TransactionType } from '../src/infrastructure/database/models/transaction.entity';
import { WithdrawalMethod } from '../src/infrastructure/database/models/withdrawal-method.entity';
import { Withdrawal } from '../src/infrastructure/database/models/withdrawal.entity';
import { UserRepositoryImpl } from '../src/infrastructure/repositories/user.repository.impl';
import { TransactionRepositoryImpl } from '../src/infrastructure/repositories/transaction.repository.impl';
import { WithdrawalMethodRepositoryImpl } from '../src/infrastructure/repositories/withdrawal-method.repository.impl';
import { WithdrawalRepositoryImpl } from '../src/infrastructure/repositories/withdrawal.repository.impl';
import { USER_REPOSITORY } from '../src/domain/repositories/user.repository';
import { TRANSACTION_REPOSITORY } from '../src/domain/repositories/transaction.repository';
import { WITHDRAWAL_METHOD_REPOSITORY } from '../src/domain/repositories/withdrawal-method.repository';
import { WITHDRAWAL_REPOSITORY } from '../src/domain/repositories/withdrawal.repository';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import appConfig from '../src/infrastructure/config/app.config';

const TEST_USER_ID = 'e874b703-2de3-4704-89eb-8ad837c11ed3';
const METHOD_ID = 'c3d4e5f6-a7b8-9012-cdef-123456789012';

describe('Rewards API (e2e)', () => {
  let app: INestApplication;
  let userRepo: Repository<User>;
  let transactionRepo: Repository<Transaction>;
  let methodRepo: Repository<WithdrawalMethod>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          load: [appConfig],
        }),
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DATABASE_HOST || 'localhost',
          port: parseInt(process.env.DATABASE_PORT || '5432', 10),
          username: process.env.DATABASE_USER || 'postgres',
          password: process.env.DATABASE_PASSWORD || 'postgres',
          database: process.env.DATABASE_NAME || 'kiwi_rewards_test',
          entities: [User, Transaction, WithdrawalMethod, Withdrawal],
          synchronize: true,
          dropSchema: true,
        }),
        TypeOrmModule.forFeature([User, Transaction, WithdrawalMethod, Withdrawal]),
        RewardsModule,
      ],
      providers: [
        { provide: USER_REPOSITORY, useClass: UserRepositoryImpl },
        { provide: TRANSACTION_REPOSITORY, useClass: TransactionRepositoryImpl },
        { provide: WITHDRAWAL_METHOD_REPOSITORY, useClass: WithdrawalMethodRepositoryImpl },
        { provide: WITHDRAWAL_REPOSITORY, useClass: WithdrawalRepositoryImpl },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();

    userRepo = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    transactionRepo = moduleFixture.get<Repository<Transaction>>(getRepositoryToken(Transaction));
    methodRepo = moduleFixture.get<Repository<WithdrawalMethod>>(getRepositoryToken(WithdrawalMethod));

    // Seed test data
    await userRepo.save({
      id: TEST_USER_ID,
      email: 'test@example.com',
      name: 'Test User',
      balance: 15.0,
    });

    await methodRepo.save({
      id: METHOD_ID,
      userId: TEST_USER_ID,
      accountNumber: '****1234',
      name: 'Cuenta 1234',
      type: 'bank_account',
      isActive: true,
    });

    await transactionRepo.save([
      {
        userId: TEST_USER_ID,
        type: TransactionType.REFERRAL_BONUS,
        amount: 15.0,
        description: 'Bono de referido',
        createdAt: new Date('2025-09-18T00:00:00Z'),
      },
      {
        userId: TEST_USER_ID,
        type: TransactionType.BANK_WITHDRAWAL,
        amount: -15.0,
        description: 'Retiro a cuenta',
        createdAt: new Date('2025-09-20T00:00:00Z'),
      },
    ]);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/users/:userId/rewards/balance', () => {
    it('should return 200 with balance and currency', () => {
      return request(app.getHttpServer())
        .get(`/api/users/${TEST_USER_ID}/rewards/balance`)
        .expect(200)
        .expect((res) => {
          expect(res.body.balance).toBe(15);
          expect(res.body.currency).toBe('USD');
        });
    });

    it('should return 404 for invalid user', () => {
      return request(app.getHttpServer())
        .get('/api/users/00000000-0000-0000-0000-000000000000/rewards/balance')
        .expect(404);
    });
  });

  describe('GET /api/users/:userId/rewards/transactions', () => {
    it('should return 200 with grouped transactions', () => {
      return request(app.getHttpServer())
        .get(`/api/users/${TEST_USER_ID}/rewards/transactions`)
        .expect(200)
        .expect((res) => {
          expect(res.body.groups).toBeDefined();
          expect(Array.isArray(res.body.groups)).toBe(true);
          expect(res.body.groups.length).toBeGreaterThan(0);
          const group = res.body.groups[0];
          expect(group.month).toBeDefined();
          expect(group.label).toBeDefined();
          expect(group.transactions).toBeDefined();
          expect(group.transactions.length).toBeGreaterThan(0);
        });
    });

    it('should return 404 for invalid user', () => {
      return request(app.getHttpServer())
        .get('/api/users/00000000-0000-0000-0000-000000000000/rewards/transactions')
        .expect(404);
    });
  });

  describe('GET /api/users/:userId/withdrawal-methods', () => {
    it('should return 200 with list of methods', () => {
      return request(app.getHttpServer())
        .get(`/api/users/${TEST_USER_ID}/withdrawal-methods`)
        .expect(200)
        .expect((res) => {
          expect(res.body.methods).toBeDefined();
          expect(Array.isArray(res.body.methods)).toBe(true);
          expect(res.body.methods.length).toBe(1);
          expect(res.body.methods[0]).toHaveProperty('id');
          expect(res.body.methods[0]).toHaveProperty('name');
          expect(res.body.methods[0]).toHaveProperty('type');
        });
    });

    it('should return 404 for invalid user', () => {
      return request(app.getHttpServer())
        .get('/api/users/00000000-0000-0000-0000-000000000000/withdrawal-methods')
        .expect(404);
    });
  });

  describe('POST /api/users/:userId/rewards/withdrawals', () => {
    it('should return 201 on successful withdrawal', () => {
      return request(app.getHttpServer())
        .post(`/api/users/${TEST_USER_ID}/rewards/withdrawals`)
        .send({ withdrawalMethodId: METHOD_ID })
        .expect(201)
        .expect((res) => {
          expect(res.body.id).toBeDefined();
          expect(res.body.amount).toBe(15);
          expect(res.body.status).toBe('processing');
          expect(res.body.withdrawalMethod).toBeDefined();
          expect(res.body.withdrawalMethod.name).toBe('Cuenta 1234');
          expect(res.body.processingDays).toBe(3);
        });
    });

    it('should return 400 for insufficient balance after withdrawal', () => {
      return request(app.getHttpServer())
        .post(`/api/users/${TEST_USER_ID}/rewards/withdrawals`)
        .send({ withdrawalMethodId: METHOD_ID })
        .expect(400);
    });

    it('should return 404 for invalid user', () => {
      return request(app.getHttpServer())
        .post('/api/users/00000000-0000-0000-0000-000000000000/rewards/withdrawals')
        .send({ withdrawalMethodId: METHOD_ID })
        .expect(404);
    });
  });
});
