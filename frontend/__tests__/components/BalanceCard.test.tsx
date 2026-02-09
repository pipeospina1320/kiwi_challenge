import { render, screen } from '@testing-library/react';
import BalanceCard from '@/components/rewards/BalanceCard';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

describe('BalanceCard', () => {
  it('renders the balance amount formatted as currency', () => {
    render(<BalanceCard balance={15} />);
    expect(screen.getByText('$15.00')).toBeInTheDocument();
  });

  it('renders "Monto acumulado" label', () => {
    render(<BalanceCard balance={15} />);
    expect(screen.getByText('Monto acumulado')).toBeInTheDocument();
  });

  it('renders enabled "Retirar →" button when balance > 0', () => {
    render(<BalanceCard balance={15} />);
    const button = screen.getByRole('button', { name: /retirar/i });
    expect(button).toBeInTheDocument();
    expect(button).not.toBeDisabled();
  });

  it('renders disabled button when balance is 0', () => {
    render(<BalanceCard balance={0} />);
    const button = screen.getByRole('button', { name: /retirar/i });
    expect(button).toBeDisabled();
  });
});
