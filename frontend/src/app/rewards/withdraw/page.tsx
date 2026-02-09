'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchBalance } from '@/services/api';
import { useWithdrawalStore } from '@/stores/withdrawal-store';
import BackButton from '@/components/ui/BackButton';
import MethodSelector from '@/components/withdrawal/MethodSelector';
import WithdrawalSummary from '@/components/withdrawal/WithdrawalSummary';
import styles from './page.module.css';

const USER_ID = 'e874b703-2de3-4704-89eb-8ad837c11ed3';

export default function WithdrawPage() {
  const router = useRouter();
  const selectedMethod = useWithdrawalStore((s) => s.selectedMethod);
  const setAmount = useWithdrawalStore((s) => s.setAmount);
  const [amount, setLocalAmount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBalance() {
      try {
        const data = await fetchBalance(USER_ID);
        setLocalAmount(data.balance);
        setAmount(data.balance);
      } catch {
        // Error handled in UI
      } finally {
        setLoading(false);
      }
    }
    loadBalance();
  }, [setAmount]);

  const handleSubmit = () => {
    router.push('/rewards/withdraw/confirm');
  };

  if (loading) {
    return <div className={styles.page}><div className={styles.loading}>Cargando...</div></div>;
  }

  return (
    <div className={styles.page}>
      <BackButton href="/rewards" />
      <h1 className={styles.title}>
        {selectedMethod ? 'Retirar tus fondos' : 'Elige tu método de retiro'}
      </h1>

      <WithdrawalSummary amount={amount} onSubmit={handleSubmit} />

      <div className={styles.methodSection}>
        <MethodSelector />
      </div>
    </div>
  );
}
