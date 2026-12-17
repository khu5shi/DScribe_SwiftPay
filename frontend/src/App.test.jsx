import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';
import { MESSAGES } from './constants/messages';

describe('App routing shell, layout, and centralized messages', () => {
  it('renders checkout dashboard, sidebar, footer, and professional placeholders on /', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getByRole('heading', { name: /checkout/i })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: /workspace sidebar/i })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Full name on card')).toBeInTheDocument();
  });

  it('renders 404 page on unknown route', () => {
    window.history.pushState({}, '', '/does-not-exist');
    render(<App />);
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });

  it('formats all centralized alert and status messages to start with Please and end with a full stop', () => {
    const messagesToCheck = [
      MESSAGES.OFFLINE_BANNER.title,
      MESSAGES.OFFLINE_BANNER.description,
      MESSAGES.STORAGE_WARNING,
      MESSAGES.OFFLINE_FORM_HINT,
      MESSAGES.PROCESSING.NORMAL,
      MESSAGES.PROCESSING.SLOW,
      MESSAGES.PROCESSING.LIVE_NORMAL(1, 3),
      MESSAGES.PROCESSING.LIVE_SLOW,
      MESSAGES.SUCCESS.SUBTITLE,
      MESSAGES.SUCCESS.LIVE,
      MESSAGES.FAILED.DEFAULT_REASON,
      MESSAGES.FAILED.EXHAUSTED,
      MESSAGES.FAILED.NETWORK,
      MESSAGES.FAILED.CONNECTION_LOST,
      MESSAGES.FAILED.INVALID_PAYLOAD,
      MESSAGES.TIMEOUT.DEFAULT,
      MESSAGES.TIMEOUT.EXHAUSTED,
      MESSAGES.TIMEOUT.INTERRUPTED,
      MESSAGES.VALIDATION.NAME_REQUIRED,
      MESSAGES.VALIDATION.CARD_REQUIRED,
      MESSAGES.VALIDATION.EXPIRY_REQUIRED,
      MESSAGES.VALIDATION.CVV_REQUIRED,
      MESSAGES.VALIDATION.AMOUNT_REQUIRED,
    ];

    for (const msg of messagesToCheck) {
      expect(msg.startsWith('Please')).toBe(true);
      expect(msg.endsWith('.')).toBe(true);
    }
  });
});
