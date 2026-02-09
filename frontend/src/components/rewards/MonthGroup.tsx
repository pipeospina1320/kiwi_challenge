import { TransactionGroup } from '@/types';
import TransactionItem from './TransactionItem';
import styles from './MonthGroup.module.css';

interface MonthGroupProps {
  group: TransactionGroup;
}

export default function MonthGroup({ group }: MonthGroupProps) {
  return (
    <div className={styles.group}>
      <h3 className={styles.label}>{group.label}</h3>
      <div className={styles.transactions}>
        {group.transactions.map((tx) => (
          <TransactionItem key={tx.id} transaction={tx} />
        ))}
      </div>
    </div>
  );
}
