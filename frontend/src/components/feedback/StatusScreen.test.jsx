import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PAYMENT_STATUSES } from '../../constants/payment';
import { StatusScreen } from './StatusScreen';

const sampleTx = {
  id: 'tx-abc-123',
  amountMinor: 250000,
  currency: 'INR',
  status: PAYMENT_STATUSES.SUCCESS,
  attempts: 1,
  cardType: 'visa',
  last4: '4242',
  cardholderName: 'Aarav Sharma',
  failureReason: null,
  createdAt: '2026-12-17T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:02.000Z',
};

describe('StatusScreen accessibility and lifecycle views', () => {
  it('focuses processing heading and shows slow-request notice', () => {
    render(
      <MemoryRouter>
        <StatusScreen
          status={PAYMENT_STATUSES.PROCESSING}
          attemptCount={1}
          currentTransactionId="tx-1"
          errorMessage={null}
          isSlowRequest={true}
          hasInMemoryPayload={true}
          currentTransaction={null}
          isOnline={true}
          onRetry={vi.fn()}
          onNewPayment={vi.fn()}
        />
      </MemoryRouter>
    );

    const heading = screen.getByRole('heading', { name: /processing payment/i });
    expect(heading).toHaveFocus();
    expect(screen.getAllByText(/taking longer than usual/i)).toHaveLength(2);
  });

  it('focuses success heading and renders receipt details', () => {
    render(
      <MemoryRouter>
        <StatusScreen
          status={PAYMENT_STATUSES.SUCCESS}
          attemptCount={1}
          currentTransactionId="tx-abc-123"
          errorMessage={null}
          isSlowRequest={false}
          hasInMemoryPayload={false}
          currentTransaction={sampleTx}
          isOnline={true}
          onRetry={vi.fn()}
          onNewPayment={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /payment successful/i })).toHaveFocus();
    expect(screen.getByText(/tx-abc-123/)).toBeInTheDocument();
    expect(screen.getByText(/4242/)).toBeInTheDocument();
    expect(screen.getByText(/2,500\.00/)).toBeInTheDocument();
  });

  it('removes retry button after 3rd failed attempt and calls onNewPayment', async () => {
    const user = userEvent.setup();
    const onNewPayment = vi.fn();

    render(
      <MemoryRouter>
        <StatusScreen
          status={PAYMENT_STATUSES.FAILED}
          attemptCount={3}
          currentTransactionId="tx-1"
          errorMessage="Insufficient funds"
          isSlowRequest={false}
          hasInMemoryPayload={false}
          currentTransaction={null}
          isOnline={true}
          onRetry={vi.fn()}
          onNewPayment={onNewPayment}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /failed after 3 attempts/i })).toHaveFocus();
    expect(screen.queryByRole('button', { name: /retry payment/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /new payment/i }));
    expect(onNewPayment).toHaveBeenCalledTimes(1);
  });
});
