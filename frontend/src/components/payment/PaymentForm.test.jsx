import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DashboardPage } from '../../pages/DashboardPage';

describe('PaymentForm & CardPreview integration', () => {
  it('shows no errors on initial load, validates on blur, and updates card preview without CVV', async () => {
    const user = userEvent.setup();
    render(<DashboardPage />);

    // No errors on initial load
    expect(screen.queryByText(/is required/i)).not.toBeInTheDocument();
    const submitBtn = screen.getByRole('button', { name: /pay now/i });
    expect(submitBtn).toBeDisabled();
    expect(screen.getByText(/still needed:/i)).toBeInTheDocument();

    // Blur empty cardholder name -> error appears
    const nameInput = screen.getByLabelText(/cardholder name/i);
    await user.click(nameInput);
    await user.tab();
    expect(screen.getByText(/please enter the cardholder name/i)).toBeInTheDocument();
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');

    // Type valid name -> error clears live and preview updates
    await user.type(nameInput, 'Aarav Sharma');
    expect(screen.queryByText(/please enter the cardholder name/i)).not.toBeInTheDocument();
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();

    // Type Visa card -> badge appears
    const cardInput = screen.getByLabelText(/card number/i);
    await user.type(cardInput, '4242424242424242');
    expect(cardInput).toHaveValue('4242 4242 4242 4242');
    expect(screen.getAllByText('Visa').length).toBeGreaterThanOrEqual(1);

    // Fill expiry, CVV, amount -> submit becomes enabled
    await user.type(screen.getByLabelText(/expiry/i), '1228');
    const cvvInput = screen.getByLabelText(/cvv/i);
    await user.type(cvvInput, '789');
    await user.type(screen.getByLabelText(/amount/i), '1500.50');

    expect(submitBtn).toBeEnabled();
    // CVV must never appear in preview
    const preview = screen.getByRole('region', { name: /live card preview/i });
    expect(preview).not.toHaveTextContent('789');
  });

  it('revalidates CVV when switching from Visa (3 digits) to Amex (4 digits)', async () => {
    const user = userEvent.setup();
    render(<DashboardPage />);

    await user.type(screen.getByLabelText(/card number/i), '4242424242424242');
    const cvvInput = screen.getByLabelText(/cvv/i);
    await user.type(cvvInput, '123');
    await user.tab();
    expect(screen.queryByText(/must be 4 digits/i)).not.toBeInTheDocument();

    // Replace card number with Amex
    const cardInput = screen.getByLabelText(/card number/i);
    await user.clear(cardInput);
    await user.type(cardInput, '378282246310005');
    expect(screen.getByText(/4-digit amex cvv/i)).toBeInTheDocument();
  });
});
