import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './database/models/user.entity';
import { Transaction } from './database/models/transaction.entity';
import { WithdrawalMethod } from './database/models/withdrawal-method.entity';
import { Withdrawal } from './database/models/withdrawal.entity';
import { UserRepositoryImpl } from './repositories/user.repository.impl';
import { TransactionRepositoryImpl } from './repositories/transaction.repository.impl';
import { WithdrawalMethodRepositoryImpl } from './repositories/withdrawal-method.repository.impl';
import { WithdrawalRepositoryImpl } from './repositories/withdrawal.repository.impl';
import { USER_REPOSITORY } from '../domain/repositories/user.repository';
import { TRANSACTION_REPOSITORY } from '../domain/repositories/transaction.repository';
import { WITHDRAWAL_METHOD_REPOSITORY } from '../domain/repositories/withdrawal-method.repository';
import { WITHDRAWAL_REPOSITORY } from '../domain/repositories/withdrawal.repository';

const repositoryProviders = [
  { provide: USER_REPOSITORY, useClass: UserRepositoryImpl },
  { provide: TRANSACTION_REPOSITORY, useClass: TransactionRepositoryImpl },
  {
    provide: WITHDRAWAL_METHOD_REPOSITORY,
    useClass: WithdrawalMethodRepositoryImpl,
  },
  { provide: WITHDRAWAL_REPOSITORY, useClass: WithdrawalRepositoryImpl },
];

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('database.host'),
        port: configService.get('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.database'),
        entities: [User, Transaction, WithdrawalMethod, Withdrawal],
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([User, Transaction, WithdrawalMethod, Withdrawal]),
  ],
  providers: [...repositoryProviders],
  exports: [TypeOrmModule, ...repositoryProviders],
})
export class DataBaseModule {}
