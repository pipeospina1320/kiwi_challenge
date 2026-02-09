import { DataSource } from 'typeorm';
import { User } from './infrastructure/database/models/user.entity';
import {
  Transaction,
  TransactionType,
} from './infrastructure/database/models/transaction.entity';
import { WithdrawalMethod } from './infrastructure/database/models/withdrawal-method.entity';
import { Withdrawal } from './infrastructure/database/models/withdrawal.entity';

const SEED_USER_ID = 'e874b703-2de3-4704-89eb-8ad837c11ed3';
const METHOD_1_ID = '09f13f1f-0bd5-4ab6-a8e7-29159a4dd47f';
const METHOD_2_ID = 'b8179a99-6b05-4fbb-9bbc-6408d4cc261f';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',
    database: process.env.DATABASE_NAME || 'kiwi_rewards',
    entities: [User, Transaction, Withdrawal, WithdrawalMethod],
    synchronize: true,
  });

  await dataSource.initialize();

  const userRepo = dataSource.getRepository(User);
  const transactionRepo = dataSource.getRepository(Transaction);
  const methodRepo = dataSource.getRepository(WithdrawalMethod);

  // Clear existing data
  await transactionRepo
    .createQueryBuilder()
    .delete()
    .from(Transaction)
    .execute();
  await methodRepo
    .createQueryBuilder()
    .delete()
    .from(WithdrawalMethod)
    .execute();
  await userRepo.createQueryBuilder().delete().from(User).execute();

  // Create user
  const user = userRepo.create({
    id: SEED_USER_ID,
    email: 'usuario@ejemplo.com',
    name: 'Usuario Demo',
    balance: 15.0,
  });
  await userRepo.save(user);

  // Create withdrawal methods
  const method1 = methodRepo.create({
    id: METHOD_1_ID,
    userId: SEED_USER_ID,
    accountNumber: '****1234',
    name: 'Cuenta 1234',
    type: 'bank_account',
    isActive: true,
  });
  const method2 = methodRepo.create({
    id: METHOD_2_ID,
    userId: SEED_USER_ID,
    accountNumber: '****5678',
    name: 'Cuenta 5678',
    type: 'bank_account',
    isActive: true,
  });
  await methodRepo.save([method1, method2]);

  // Create transactions
  const transactions = [
    {
      userId: SEED_USER_ID,
      type: TransactionType.CASHBACK,
      amount: 15.0,
      description: 'Cashback',
      createdAt: new Date('2025-07-10T00:00:00Z'),
    },
    {
      userId: SEED_USER_ID,
      type: TransactionType.REFERRAL_BONUS,
      amount: 15.0,
      description: 'Bono de referido',
      createdAt: new Date('2025-07-15T00:00:00Z'),
    },
    {
      userId: SEED_USER_ID,
      type: TransactionType.ATH_MOVIL_WITHDRAWAL,
      amount: -15.0,
      description: 'Retiro ATH Móvil',
      createdAt: new Date('2025-08-05T00:00:00Z'),
    },
    {
      userId: SEED_USER_ID,
      type: TransactionType.REFERRAL_BONUS,
      amount: 15.0,
      description: 'Bono de referido',
      createdAt: new Date('2025-09-18T00:00:00Z'),
    },
    {
      userId: SEED_USER_ID,
      type: TransactionType.BANK_WITHDRAWAL,
      amount: -15.0,
      description: 'Retiro a cuenta',
      createdAt: new Date('2025-09-20T00:00:00Z'),
    },
  ];

  for (const txData of transactions) {
    const tx = transactionRepo.create(txData);
    await transactionRepo.save(tx);
  }

  console.log('Seed data inserted successfully');
  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
