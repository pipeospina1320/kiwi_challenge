import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT || '3001', 10),
  withdrawalCooldownMinutes: parseInt(
    process.env.WITHDRAWAL_COOLDOWN_MINUTES || '5',
    10,
  ),
  withdrawalProcessingDays: parseInt(
    process.env.WITHDRAWAL_PROCESSING_DAYS || '3',
    10,
  ),
}));
