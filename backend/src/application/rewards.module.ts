import { Module } from '@nestjs/common';
import { RewardsController } from './controllers/reward/rewards.controller';
import { RewardsService } from './services/rewards.service';

@Module({
  controllers: [RewardsController],
  providers: [RewardsService],
})
export class RewardsModule {}
