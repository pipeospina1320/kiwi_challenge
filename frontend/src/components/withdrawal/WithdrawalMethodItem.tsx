'use client';

import { WithdrawalMethod } from '@/types';
import styles from './WithdrawalMethodItem.module.css';

interface WithdrawalMethodItemProps {
  method: WithdrawalMethod;
  selected: boolean;
  onSelect: (method: WithdrawalMethod) => void;
}

export default function WithdrawalMethodItem({ method, selected, onSelect }: WithdrawalMethodItemProps) {
  return (
    <button
      className={`${styles.item} ${selected ? styles.selected : ''}`}
      onClick={() => onSelect(method)}
    >
      <span className={styles.icon}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      </span>
      <span className={styles.name}>{method.name}</span>
    </button>
  );
}
