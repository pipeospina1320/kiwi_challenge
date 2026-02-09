'use client';

import { useRouter } from 'next/navigation';
import { useWithdrawalStore } from '@/stores/withdrawal-store';
import InfoBanner from '@/components/ui/InfoBanner';
import Button from '@/components/ui/Button';
import styles from './SuccessConfirmation.module.css';

export default function SuccessConfirmation() {
  const router = useRouter();
  const result = useWithdrawalStore((s) => s.withdrawalResult);
  const reset = useWithdrawalStore((s) => s.reset);

  if (!result) return null;

  const accountEnding = result.withdrawalMethod.name.replace(/\D/g, '').slice(-4);

  const handleReturn = () => {
    reset();
    router.push('/rewards');
  };

  return (
    <div className={styles.container}>
      <div className={styles.iconWrapper}>
        <div className={styles.iconCircle}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#22a45d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      </div>

      <h1 className={styles.title}>¡Tu retiro fue exitoso!</h1>
      <p className={styles.message}>
        Procesamos tu solicitud y enviamos tu recompensa a tu cuenta bancaria terminada en {accountEnding}.
      </p>

      <div className={styles.footer}>
        <InfoBanner>
          El pago puede tardar hasta {result.processingDays} días hábiles en reflejarse en tu cuenta.
        </InfoBanner>

        <Button onClick={handleReturn}>
          Regresar a Rewards
        </Button>
      </div>
    </div>
  );
}
