import { TransactionGroup } from '@/types';
import MonthGroup from './MonthGroup';

interface TransactionListProps {
  groups: TransactionGroup[];
}

export default function TransactionList({ groups }: TransactionListProps) {
  return (
    <div>
      {groups.map((group) => (
        <MonthGroup key={group.month} group={group} />
      ))}
    </div>
  );
}
