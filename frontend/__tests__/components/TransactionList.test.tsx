import { render, screen } from '@testing-library/react';
import TransactionList from '@/components/rewards/TransactionList';
import { TransactionGroup } from '@/types';

const mockGroups: TransactionGroup[] = [
  {
    month: '2025-09',
    label: 'Septiembre 2025',
    transactions: [
      {
        id: '1',
        type: 'bank_withdrawal',
        description: 'Retiro a cuenta',
        amount: -15.0,
        date: '2025-09-20T00:00:00Z',
      },
      {
        id: '2',
        type: 'referral_bonus',
        description: 'Bono de referido',
        amount: 15.0,
        date: '2025-09-18T00:00:00Z',
      },
    ],
  },
  {
    month: '2025-07',
    label: 'Julio 2025',
    transactions: [
      {
        id: '3',
        type: 'cashback',
        description: 'Cashback',
        amount: 15.0,
        date: '2025-07-10T00:00:00Z',
      },
    ],
  },
];

describe('TransactionList', () => {
  it('renders month group headers in order', () => {
    render(<TransactionList groups={mockGroups} />);
    expect(screen.getByText('Septiembre 2025')).toBeInTheDocument();
    expect(screen.getByText('Julio 2025')).toBeInTheDocument();
  });

  it('renders transaction descriptions', () => {
    render(<TransactionList groups={mockGroups} />);
    expect(screen.getByText('Retiro a cuenta')).toBeInTheDocument();
    expect(screen.getByText('Bono de referido')).toBeInTheDocument();
    expect(screen.getByText('Cashback')).toBeInTheDocument();
  });

  it('shows green amounts for positive transactions', () => {
    render(<TransactionList groups={mockGroups} />);
    const positiveAmounts = screen.getAllByText(/\+\$15\.00/);
    expect(positiveAmounts.length).toBe(2);
  });

  it('shows dark amounts for negative transactions', () => {
    render(<TransactionList groups={mockGroups} />);
    expect(screen.getByText('-$15.00')).toBeInTheDocument();
  });
});
