import { Transaction } from '@/types';
import { formatDate, formatSignedCurrency } from '@/lib/format';
import TransactionIcon from './TransactionIcon';
import styles from './TransactionItem.module.css';

interface TransactionItemProps {
  transaction: Transaction;
}

export default function TransactionItem({ transaction }: TransactionItemProps) {
  const isPositive = transaction.amount >= 0;

  return (
    <div className={styles.item}>
      <TransactionIcon type={transaction.type} />
      <div className={styles.info}>
        <span className={styles.title}>{transaction.description}</span>
        <span className={styles.date}>{formatDate(transaction.date)}</span>
      </div>
      <span className={`${styles.amount} ${isPositive ? styles.positive : styles.negative}`}>
        {formatSignedCurrency(transaction.amount)}
      </span>
    </div>
  );
}
