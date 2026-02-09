export interface BalanceResponse {
  balance: number;
  currency: string;
}

export type TransactionType = 'referral_bonus' | 'cashback' | 'bank_withdrawal' | 'ath_movil_withdrawal';

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  date: string;
}

export interface TransactionGroup {
  month: string;
  label: string;
  transactions: Transaction[];
}

export interface TransactionListResponse {
  groups: TransactionGroup[];
}

export interface WithdrawalMethod {
  id: string;
  name: string;
  type: string;
}

export interface WithdrawalMethodListResponse {
  methods: WithdrawalMethod[];
}

export interface WithdrawalResponse {
  id: string;
  amount: number;
  status: string;
  withdrawalMethod: {
    name: string;
    type: string;
  };
  processingDays: number;
  createdAt: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
}
