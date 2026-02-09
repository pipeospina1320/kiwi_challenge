import { IsUUID } from 'class-validator';

export class CreateWithdrawalDto {
  @IsUUID()
  withdrawalMethodId: string;
}
