'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createWithdrawal } from '@/services/api';
import { useWithdrawalStore } from '@/stores/withdrawal-store';
import { formatCurrency } from '@/lib/format';
import { ApiError } from '@/types';
import BackButton from '@/components/ui/BackButton';
import InfoBanner from '@/components/ui/InfoBanner';
import Button from '@/components/ui/Button';
import styles from './page.module.css';

const USER_ID = 'e874b703-2de3-4704-89eb-8ad837c11ed3';

export default function ConfirmPage() {
  const router = useRouter();
  const selectedMethod = useWithdrawalStore((s) => s.selectedMethod);
  const amount = useWithdrawalStore((s) => s.withdrawalAmount);
  const setResult = useWithdrawalStore((s) => s.setResult);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!selectedMethod) {
    router.push('/rewards/withdraw');
    return null;
  }

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await createWithdrawal(USER_ID, selectedMethod.id);
      setResult(result);
      router.push('/rewards/withdraw/success');
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError.statusCode === 429) {
        setError('Debes esperar unos minutos antes de realizar otro retiro con el mismo monto');
      } else if (apiError.statusCode === 400) {
        setError('Saldo insuficiente para realizar el retiro');
      } else {
        setError('Ha ocurrido un error. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <BackButton href="/rewards/withdraw" />
      <h1 className={styles.title}>Confirmar retiro</h1>

      <div className={styles.details}>
        <div className={styles.row}>
          <span className={styles.label}>Monto</span>
          <span className={styles.value}>{formatCurrency(amount)}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>Método de retiro</span>
          <span className={styles.value}>{selectedMethod.name}</span>
        </div>
      </div>

      {error && (
        <div className={styles.error}>
          <InfoBanner>{error}</InfoBanner>
        </div>
      )}

      <div className={styles.footer}>
        <InfoBanner>
          <strong>Debes esperar unos minutos</strong> antes de realizar otro retiro con el mismo monto.
        </InfoBanner>
        <Button onClick={handleConfirm} disabled={loading}>
          {loading ? 'Procesando...' : 'Retirar fondos'}
        </Button>
      </div>
    </div>
  );
}
