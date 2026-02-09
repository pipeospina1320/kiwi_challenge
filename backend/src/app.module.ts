import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import databaseConfig from './infrastructure/config/database.config';
import appConfig from './infrastructure/config/app.config';
import { DataBaseModule } from './infrastructure/database.module';
import { RewardsModule } from './application/rewards.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, appConfig],
    }),
    DataBaseModule,
    RewardsModule,
  ],
})
export class AppModule {}
