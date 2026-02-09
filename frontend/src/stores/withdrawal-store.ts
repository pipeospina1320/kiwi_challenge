import { create } from 'zustand';
import { WithdrawalMethod, WithdrawalResponse } from '@/types';

interface WithdrawalState {
  selectedMethod: WithdrawalMethod | null;
  withdrawalAmount: number;
  withdrawalResult: WithdrawalResponse | null;
  setMethod: (method: WithdrawalMethod) => void;
  setAmount: (amount: number) => void;
  setResult: (result: WithdrawalResponse) => void;
  reset: () => void;
}

export const useWithdrawalStore = create<WithdrawalState>((set) => ({
  selectedMethod: null,
  withdrawalAmount: 0,
  withdrawalResult: null,
  setMethod: (method) => set({ selectedMethod: method }),
  setAmount: (amount) => set({ withdrawalAmount: amount }),
  setResult: (result) => set({ withdrawalResult: result }),
  reset: () => set({ selectedMethod: null, withdrawalAmount: 0, withdrawalResult: null }),
}));
