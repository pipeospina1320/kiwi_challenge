import { useWithdrawalStore } from '@/stores/withdrawal-store';

describe('withdrawal-store', () => {
  beforeEach(() => {
    useWithdrawalStore.getState().reset();
  });

  it('setMethod updates selectedMethod', () => {
    const method = { id: '1', name: 'Cuenta 1234', type: 'bank_account' };
    useWithdrawalStore.getState().setMethod(method);
    expect(useWithdrawalStore.getState().selectedMethod).toEqual(method);
  });

  it('setAmount updates withdrawalAmount', () => {
    useWithdrawalStore.getState().setAmount(15);
    expect(useWithdrawalStore.getState().withdrawalAmount).toBe(15);
  });

  it('setResult updates withdrawalResult', () => {
    const result = {
      id: 'w-1',
      amount: 15,
      status: 'processing',
      withdrawalMethod: { name: 'Cuenta 1234', type: 'bank_account' },
      processingDays: 3,
      createdAt: '2025-09-20T14:30:00Z',
    };
    useWithdrawalStore.getState().setResult(result);
    expect(useWithdrawalStore.getState().withdrawalResult).toEqual(result);
  });

  it('reset clears all state', () => {
    const method = { id: '1', name: 'Cuenta 1234', type: 'bank_account' };
    useWithdrawalStore.getState().setMethod(method);
    useWithdrawalStore.getState().setAmount(15);
    useWithdrawalStore.getState().reset();

    const state = useWithdrawalStore.getState();
    expect(state.selectedMethod).toBeNull();
    expect(state.withdrawalAmount).toBe(0);
    expect(state.withdrawalResult).toBeNull();
  });
});
