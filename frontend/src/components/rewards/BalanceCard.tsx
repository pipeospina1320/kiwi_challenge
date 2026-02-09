'use client';

import { useRouter } from 'next/navigation';
import { formatCurrency } from '@/lib/format';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import styles from './BalanceCard.module.css';

interface BalanceCardProps {
  balance: number;
}

export default function BalanceCard({ balance }: BalanceCardProps) {
  const router = useRouter();

  return (
    <Card>
      <div className={styles.container}>
        <div className={styles.info}>
          <span className={styles.label}>Monto acumulado</span>
          <span className={styles.amount}>{formatCurrency(balance)}</span>
        </div>
        <Button
          variant="dark"
          disabled={balance === 0}
          onClick={() => router.push('/rewards/withdraw')}
        >
          Retirar →
        </Button>
      </div>
    </Card>
  );
}
