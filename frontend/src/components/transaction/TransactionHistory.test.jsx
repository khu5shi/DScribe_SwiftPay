import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PAYMENT_STATUSES } from '../../constants/payment';
import { usePaymentStore } from '../../store/paymentStore';
import { HistoryPage } from '../../pages/HistoryPage';
import { TransactionDetailsPage } from '../../pages/TransactionDetailsPage';
import { ErrorBoundary } from '../common/ErrorBoundary';

describe('History, details, and ErrorBoundary', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePaymentStore.getState()._resetForTests();
  });

  it('renders empty state with link to pay when history is empty', () => {
    render(
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/no transactions yet/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /make a payment/i })).toHaveAttribute('href', '/');
  });

  it('renders history rows as real links and shows retry-unavailable note on failed details after refresh', () => {
    usePaymentStore.setState({
      history: [
        {
          id: 'tx-failed-1',
          amountMinor: 5000,
          currency: 'USD',
          status: PAYMENT_STATUSES.FAILED,
          attempts: 1,
          cardType: 'mastercard',
          last4: '4444',
          cardholderName: 'Jane Doe',
          failureReason: 'Card declined by issuer',
          createdAt: '2026-12-17T10:00:00.000Z',
          updatedAt: '2026-12-17T10:00:02.000Z',
        },
      ],
      inMemoryPayload: null,
    });

    render(
      <MemoryRouter initialEntries={['/history']}>
        <Routes>
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/history/:id" element={<TransactionDetailsPage />} />
        </Routes>
      </MemoryRouter>
    );

    const rowLink = screen.getByRole('link', { name: /\$50\.00/i });
    expect(rowLink).toHaveAttribute('href', '/history/tx-failed-1');

    // Render details page directly for unknown ID
    render(
      <MemoryRouter initialEntries={['/history/tx-failed-1']}>
        <Routes>
          <Route path="/history/:id" element={<TransactionDetailsPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/kept only in memory/i)).toBeInTheDocument();
  });

  it('renders not-found state for unknown transaction ID', () => {
    render(
      <MemoryRouter initialEntries={['/history/unknown-id']}>
        <Routes>
          <Route path="/history/:id" element={<TransactionDetailsPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/transaction not found/i)).toBeInTheDocument();
  });

  it('catches render errors in ErrorBoundary with friendly fallback', () => {
    const originalError = console.error;
    console.error = () => {};

    function CrashComponent() {
      throw new Error('Boom');
    }

    render(
      <ErrorBoundary>
        <CrashComponent />
      </ErrorBoundary>
    );

    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument();
    console.error = originalError;
  });
});
