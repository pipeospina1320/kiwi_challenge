'use client';

import { useEffect, useState } from 'react';
import { fetchBalance, fetchTransactions } from '@/services/api';
import { TransactionGroup } from '@/types';
import BalanceCard from '@/components/rewards/BalanceCard';
import TransactionList from '@/components/rewards/TransactionList';
import styles from './page.module.css';

const USER_ID = 'e874b703-2de3-4704-89eb-8ad837c11ed3';

export default function RewardsPage() {
  const [balance, setBalance] = useState<number>(0);
  const [groups, setGroups] = useState<TransactionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [balanceData, transactionsData] = await Promise.all([
          fetchBalance(USER_ID),
          fetchTransactions(USER_ID),
        ]);
        setBalance(balanceData.balance);
        setGroups(transactionsData.groups);
      } catch {
        setError('No se pudieron cargar los datos. Intenta de nuevo.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Cargando...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Reintentar</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Rewards</h1>
      <BalanceCard balance={balance} />
      <div className={styles.transactions}>
        <TransactionList groups={groups} />
      </div>
    </div>
  );
}
