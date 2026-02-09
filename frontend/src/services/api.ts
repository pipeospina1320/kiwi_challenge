const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
 
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Error de conexión' }));
    throw {
      statusCode: response.status,
      message: error.message || 'Ha ocurrido un error',
      error: error.error || 'Error',
    };
  }

  return response.json();
}

import type { BalanceResponse, TransactionListResponse, WithdrawalMethodListResponse, WithdrawalResponse } from '@/types';

export function fetchBalance(userId: string) {
  return fetchApi<BalanceResponse>(`/api/users/${userId}/rewards/balance`);
}

export function fetchTransactions(userId: string) {
  return fetchApi<TransactionListResponse>(`/api/users/${userId}/rewards/transactions`);
}

export function fetchWithdrawalMethods(userId: string) {
  return fetchApi<WithdrawalMethodListResponse>(`/api/users/${userId}/withdrawal-methods`);
}

export function createWithdrawal(userId: string, withdrawalMethodId: string) {
  console.log(JSON.stringify({ withdrawalMethodId }))
  return fetchApi<WithdrawalResponse>(`/api/users/${userId}/rewards/withdrawals`, {
    method: 'POST',
    body: JSON.stringify({ withdrawalMethodId }),
  });
}
