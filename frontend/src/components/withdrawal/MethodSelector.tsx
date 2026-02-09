'use client';

import { useRouter } from 'next/navigation';
import { useWithdrawalStore } from '@/stores/withdrawal-store';
import styles from './MethodSelector.module.css';

export default function MethodSelector() {
  const router = useRouter();
  const selectedMethod = useWithdrawalStore((s) => s.selectedMethod);

  return (
    <div>
      <p className={styles.label}>Selecciona tu método de retiro</p>
      <button
        className={styles.selector}
        onClick={() => router.push('/rewards/withdraw/select-account')}
      >
        <span className={styles.icon}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-cyan)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
            <line x1="1" y1="10" x2="23" y2="10" />
          </svg>
        </span>
        <span className={styles.text}>
          {selectedMethod ? selectedMethod.name : 'Seleccionar'}
        </span>
        <span className={styles.arrow}>›</span>
      </button>
    </div>
  );
}
