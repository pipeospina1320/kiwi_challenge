import { render, screen, fireEvent } from '@testing-library/react';
import BackButton from '@/components/ui/BackButton';

const mockPush = jest.fn();
const mockBack = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
  }),
}));

describe('BackButton Navigation', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockBack.mockClear();
  });

  it('navigates to specified href when provided', () => {
    render(<BackButton href="/rewards" />);
    const button = screen.getByLabelText('Volver');
    fireEvent.click(button);
    expect(mockPush).toHaveBeenCalledWith('/rewards');
  });

  it('calls router.back when no href provided', () => {
    render(<BackButton />);
    const button = screen.getByLabelText('Volver');
    fireEvent.click(button);
    expect(mockBack).toHaveBeenCalled();
  });

  it('renders back arrow icon', () => {
    render(<BackButton />);
    const button = screen.getByLabelText('Volver');
    expect(button).toBeInTheDocument();
    expect(button.querySelector('svg')).toBeTruthy();
  });
});
