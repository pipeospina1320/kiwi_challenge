'use client';

import { WithdrawalMethod } from '@/types';
import { useWithdrawalStore } from '@/stores/withdrawal-store';
import WithdrawalMethodItem from './WithdrawalMethodItem';
import styles from './WithdrawalMethodList.module.css';

interface WithdrawalMethodListProps {
  methods: WithdrawalMethod[];
}

export default function WithdrawalMethodList({ methods }: WithdrawalMethodListProps) {
  const selectedMethod = useWithdrawalStore((s) => s.selectedMethod);
  const setMethod = useWithdrawalStore((s) => s.setMethod);

  return (
    <div className={styles.list}>
      {methods.map((method) => (
        <WithdrawalMethodItem
          key={method.id}
          method={method}
          selected={selectedMethod?.id === method.id}
          onSelect={setMethod}
        />
      ))}
    </div>
  );
}
