'use client';

import { formatCurrency } from '@/lib/format';
import { useWithdrawalStore } from '@/stores/withdrawal-store';
import InfoBanner from '@/components/ui/InfoBanner';
import Button from '@/components/ui/Button';
import styles from './WithdrawalSummary.module.css';

interface WithdrawalSummaryProps {
  amount: number;
  onSubmit: () => void;
  loading?: boolean;
}

export default function WithdrawalSummary({ amount, onSubmit, loading }: WithdrawalSummaryProps) {
  const selectedMethod = useWithdrawalStore((s) => s.selectedMethod);

  return (
    <div className={styles.summary}>
      <div className={styles.amount}>
        <span className={styles.label}>Monto total a retirar</span>
        <span className={styles.value}>{formatCurrency(amount)}</span>
      </div>

      <div className={styles.actions}>
        <InfoBanner>
          <strong>Debes esperar unos minutos</strong> antes de realizar otro retiro con el mismo monto.
        </InfoBanner>

        <Button
          onClick={onSubmit}
          disabled={!selectedMethod || loading}
        >
          {loading ? 'Procesando...' : 'Retirar fondos'}
        </Button>
      </div>
    </div>
  );
}
