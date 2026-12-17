# SwiftPay — Payment Gateway Simulation

A production-quality React payment gateway simulation demonstrating real-world checkout UX, client-side validation, idempotent retries, `AbortController` timeout handling, `localStorage` persistence, and accessibility—built without any third-party payment SDK, UI component kit, or form library.

## Live Demo

- **Live URL:** _Pending Vercel deployment (SPA rewrite configured in `vercel.json`)_

## Tech Stack

- **UI:** React 19, Vite 8, Tailwind CSS v4, Lucide React, React Icons (`DiSwift` brand mark)
- **State & Routing:** Zustand, React Router
- **Types & Quality:** JavaScript with JSDoc types, ESLint, Prettier
- **Testing:** Vitest, React Testing Library, `jsdom`

## Setup & Scripts

This repository uses a monorepo layout (`frontend/` for the React app, ready for a future `backend/` service).

```bash
cd frontend
npm install
npm run dev
```

You can also run workspace scripts from the repository root (`npm run dev`, `npm run build`, `npm run lint`, `npm test`).

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint across the repository |
| `npm run format` | Format code with Prettier |
| `npm test` | Run Vitest unit and integration test suite |

## Architecture

Dependencies flow strictly one way:

`pages/` → `components/` → `hooks/` & `store/` → `services/` & `utils/`

- **JSX holds no business logic:** Validation, formatting, caret/backspace helpers, and currency math live in `src/utils/` and `src/hooks/usePaymentForm.js`.
- **Single storage boundary:** Only `src/services/transactionService.js` reads/writes `localStorage` (with read-merge-write by ID, corrupted-entry filtering, and stale-processing reconciliation). CVV and full card numbers are never persisted.
- **Single gateway boundary:** Only `src/store/paymentStore.js` calls `src/services/mockGateway.js`.
- **Centralized constants & types:** Magic numbers live in `src/constants/payment.js`; JSDoc types (`PaymentPayload`, `Transaction`, `PaymentStatus`, `CardType`) live in `src/types/payment.js`.

## Payment State Model

```text
idle ──(submit valid form)──▶ processing
                                 │
          ┌──────────────────────┼──────────────────────┐
          ▼                      ▼                      ▼
       success                 failed                timeout
          │                      │                      │
          │         (retry, attempts < 3)               │
          │                      └──────▶ processing ◀──┘
          │                                  │
          └──────────(new payment)──────────▶ idle ◀────┘
```

## Why Zustand?

Zustand manages the global payment lifecycle (`status`, `currentTransactionId`, `attemptCount`, `errorMessage`, `history`, and the in-memory-only `inMemoryPayload`) without requiring a React context provider or Redux boilerplate. Actions can orchestrate `AbortController` timers, stale-attempt tokens, and `localStorage` synchronization cleanly outside React render cycles, while remaining trivial to reset and test with Vitest fake timers.

## Forcing Gateway Outcomes (Development Only)

Append `?gateway=` to the URL when running `npm run dev`:

- `?gateway=success` — Forces a ~2s success response
- `?gateway=failed` — Forces a ~2s failure response with a readable reason
- `?gateway=timeout` — Forces an 8s delayed response so the frontend 6s `AbortController` triggers a timeout

## Assumptions & Notes

- **Simulated gateway:** `processPayment` uses `setTimeout` (2s normal, 8s timeout) with randomized 60% / 25% / 15% outcomes; no real network or payment processor is called.
- **In-memory sensitive data:** Full card number and CVV are held only in Zustand memory for retries during the active session and are cleared on success, after the 3rd failed/timed-out attempt, or on New payment. Consequently, retry is not offered after a page refresh.
- **Currency selection:** Switching between INR (`en-IN`) and USD (`en-US`) changes display/formatting without currency conversion.
- **Deployment & browser verification:** `vercel.json` is included for SPA routing on Vercel; pushing to GitHub, deploying to Vercel, and manual visual inspection in a live browser at 375px/1280px are left to be run after approval.
