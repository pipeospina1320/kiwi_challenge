import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { RewardsService } from '../../services/rewards.service';
import { CreateWithdrawalDto } from '../../dto/reward/create-withdrawal.dto';

@Controller('api/users/:userId')
export class RewardsController {
  constructor(private readonly rewardsService: RewardsService) {}

  @Get('rewards/balance')
  getBalance(@Param('userId') userId: string) {
    return this.rewardsService.getBalance(userId);
  }

  @Get('rewards/transactions')
  getTransactions(@Param('userId') userId: string) {
    return this.rewardsService.getTransactions(userId);
  }

  @Get('withdrawal-methods')
  getWithdrawalMethods(@Param('userId') userId: string) {
    return this.rewardsService.getWithdrawalMethods(userId);
  }

  @Post('rewards/withdrawals')
  createWithdrawal(
    @Param('userId') userId: string,
    @Body() dto: CreateWithdrawalDto,
  ) {
    return this.rewardsService.createWithdrawal(userId, dto.withdrawalMethodId);
  }
}
