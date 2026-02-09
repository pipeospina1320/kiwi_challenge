'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchWithdrawalMethods } from '@/services/api';
import { WithdrawalMethod } from '@/types';
import { useWithdrawalStore } from '@/stores/withdrawal-store';
import BackButton from '@/components/ui/BackButton';
import WithdrawalMethodList from '@/components/withdrawal/WithdrawalMethodList';
import Button from '@/components/ui/Button';
import styles from './page.module.css';

const USER_ID = 'e874b703-2de3-4704-89eb-8ad837c11ed3';

export default function SelectAccountPage() {
  const router = useRouter();
  const selectedMethod = useWithdrawalStore((s) => s.selectedMethod);
  const [methods, setMethods] = useState<WithdrawalMethod[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMethods() {
      try {
        const data = await fetchWithdrawalMethods(USER_ID);
        setMethods(data.methods);
      } catch {
        // Error handled in UI
      } finally {
        setLoading(false);
      }
    }
    loadMethods();
  }, []);

  const handleContinue = () => {
    router.push('/rewards/withdraw');
  };

  if (loading) {
    return <div className={styles.page}><div className={styles.loading}>Cargando...</div></div>;
  }

  return (
    <div className={styles.page}>
      <BackButton href="/rewards/withdraw" />
      <h1 className={styles.title}>Elige tu método de retiro</h1>

      {methods.length === 0 ? (
        <p className={styles.empty}>No tienes métodos de retiro registrados.</p>
      ) : (
        <WithdrawalMethodList methods={methods} />
      )}

      <div className={styles.footer}>
        <Button onClick={handleContinue} disabled={!selectedMethod}>
          Continuar
        </Button>
      </div>
    </div>
  );
}
