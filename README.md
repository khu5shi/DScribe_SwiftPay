# SwiftPay — Payment Gateway Simulation

A production-grade React payment gateway simulation built with a focus on real-world checkout UX, strict client-side validation, idempotent retries, `AbortController` timeout handling, resilient `localStorage` persistence, and WCAG-conscious accessibility—implemented **without** any third-party payment SDK, UI component library, or form library.

- **Live Demo:** https://dscribe-swiftpay.vercel.app/
- **Repository:** https://github.com/khu5shi/DScribe_SwiftPay

---

## Key Features

### 1. Checkout Form & Card Handling
- **Real-Time & Blur-First Validation:** Errors appear on blur and update live thereafter; the submit button remains disabled with a clear missing-fields hint until all inputs are valid.
- **Card Network Detection & Luhn Check:** Detects **Visa** (`4`, 13/16/19 digits), **Mastercard** (`51–55`, `2221–2720`, 16 digits), and **Amex** (`34`/`37`, 15 digits) as soon as the prefix matches, enforces Luhn validation, and formats numbers in 4-digit groups while preserving caret position and Backspace across spaces.
- **Expiry & CVV Rules:** Supports `MM/YY` (auto-prefixing `2–9` to `02–09`, `MM/YYYY` paste, Backspace across `/`), rejects past dates or >20 years ahead, and dynamically enforces 3-digit CVV (or 4-digit for Amex).
- **Amount & Currency:** Decimal-safe `inputMode="decimal"` input (`> 0`, `≤ 1,000,000`, up to 2 decimals) with `INR` (`en-IN`) and `USD` (`en-US`) formatting via `Intl.NumberFormat` and integer minor-unit (`amountMinor`) storage.
- **Live Card Preview & Order Summary:** Real-time card preview (never displaying CVV) with clean truncation on long names and responsive 19-digit layout down to `375px` mobile.

### 2. Gateway Simulation, Timeout & Idempotent Retries
- **Mock Gateway (`mockGateway.js`):** Simulates randomized **Success (60%)**, **Failed (25%)**, and **Slow/Timeout (15%, 8s)** outcomes using `setTimeout` and `AbortSignal` cleanup.
- **6s `AbortController` Guard:** Aborts slow requests at `6,000 ms` and surfaces a slow-network notice after `3,000 ms`.
- **Idempotency & 3-Attempt Cap:** Generates one UUID v4 (`crypto.randomUUID()` with `crypto.getRandomValues` fallback) before attempt 1 and reuses it across up to 3 total attempts, upserting a single record in history.
- **In-Memory Sensitive Data:** Full card number and CVV are held only in Zustand memory for active-session retries and cleared on success, 3rd failure, or New payment—never written to `localStorage` or logs.

### 3. Edge Cases & Accessibility
- Guards against double-click / repeated Enter submits, stale out-of-order responses, offline submits, mid-flight connection loss, corrupted/blocked `localStorage`, multi-tab writes (`storage` event sync), and stale `>10s` processing records after refresh.
- Full keyboard navigation, visible focus rings, `aria-invalid` + `aria-describedby` field errors, `aria-live="polite"` status announcements, and automatic focus management across state and route transitions.

---

## Tech Stack

| Layer | Technology | Rationale |
| --- | --- | --- |
| **UI & Styling** | React 19, Vite 8, Tailwind CSS v4 | Fast build/HMR with utility-first styling and custom theme tokens |
| **Icons** | Lucide React, React Icons (`DiSwift`) | Crisp UI icons + `DiSwift` brand mark |
| **State Management** | Zustand | Lightweight global store without Provider boilerplate; orchestrates `AbortController` timers outside React render cycles |
| **Routing** | React Router | Declarative routes (`/`, `/history`, `/history/:id`, `*`) with SPA rewrites |
| **Types & Quality** | JavaScript + JSDoc, ESLint, Prettier | Strict JSDoc type contracts (`PaymentPayload`, `Transaction`, `PaymentStatus`, `CardType`) |
| **Testing** | Vitest, React Testing Library, `jsdom` | Fast unit & integration tests with fake timers for gateway/store lifecycles |

---

## Architecture

### Monorepo Layout

```text
DScribe_SwiftPay/
├── package.json              # Root npm workspace ("workspaces": ["frontend"])
├── vercel.json               # Root Vercel monorepo build & SPA rewrite config
├── .prettierrc               # Shared formatting rules
├── docs/                     # Documentation (assignment brief excluded via .gitignore)
└── frontend/
    ├── public/
    │   ├── favicon.svg       # SwiftPay tab icon
    │   └── _redirects        # Fallback SPA rewrite rule
    ├── src/
    │   ├── constants/        # payment.js (timings, limits, probabilities), messages.js
    │   ├── types/            # JSDoc typedefs (payment.js)
    │   ├── utils/            # validators.js, cardUtils.js, formatters.js, dateUtils.js, id.js
    │   ├── services/         # mockGateway.js, transactionService.js
    │   ├── store/            # paymentStore.js (Zustand lifecycle & history state)
    │   ├── hooks/            # usePaymentForm.js, useOnlineStatus.js, useFocusOnChange.js
    │   ├── components/
    │   │   ├── common/       # Button, Input, Select, Badge, FieldError, EmptyState, ErrorBoundary
    │   │   ├── layout/       # AppLayout, Header, Sidebar, Footer
    │   │   ├── payment/      # PaymentForm, CardInput, ExpiryInput, CvvInput, AmountInput, CardPreview
    │   │   ├── feedback/     # StatusScreen, ProcessingView, SuccessView, FailedView, TimeoutView, OfflineBanner
    │   │   └── transaction/  # TransactionHistory, TransactionItem, TransactionDetails, StatusBadge
    │   └── pages/            # DashboardPage, HistoryPage, TransactionDetailsPage, NotFoundPage
    ├── eslint.config.js
    ├── vite.config.js
    └── package.json
```

### Dependency & Separation Rules
- **One-way data flow:** `pages/` → `components/` → `hooks/` & `store/` → `services/` & `utils/`.
- **Zero business logic in JSX:** Validation, formatting, caret handling, and minor-unit math live strictly in `utils/` and `hooks/`.
- **Strict boundaries:** Only `transactionService.js` accesses `localStorage`, and only `paymentStore.js` calls `mockGateway.js`.
- **Centralized configuration:** All magic numbers (`2000ms`, `3000ms`, `6000ms`, `8000ms`, `10000ms`, `3` attempts) live in `src/constants/payment.js`, and all UI/validation messages live in `src/constants/messages.js`.

---

## Payment State Machine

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

| From | Event | To | Notes |
| --- | --- | --- | --- |
| `idle` | Submit valid form | `processing` | Generates UUID, saves `processing` record, starts 3s/6s timers |
| `processing` | Gateway `ok: true` | `success` | Clears `inMemoryPayload`, updates transaction record |
| `processing` | Gateway failure / network error | `failed` | Increments attempts; clears payload if attempt 3 |
| `processing` | 6s `AbortController` timeout | `timeout` | Aborts gateway promise; clears payload if attempt 3 |
| `failed` / `timeout` | Retry (`attempts < 3`) | `processing` | Reuses same `transactionId` and upserts same record |
| Any result | New payment | `idle` | Resets form, clears `inMemoryPayload`, focuses first input |

---

## Local Setup & Scripts

### Prerequisites
- **Node.js** `>= 20` (tested on `v24.21.0`)
- **npm** `>= 10`

### Installation & Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/khu5shi/DScribe_SwiftPay.git
cd DScribe_SwiftPay

# 2. Install frontend dependencies
cd frontend
npm install

# 3. Start the development server
npm run dev
```

You can also run workspace scripts directly from the repository root:

| Command (from root or `frontend/`) | Description |
| --- | --- |
| `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `npm run build` | Build production bundle into `frontend/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across `frontend/` |
| `npm test` | Run Vitest unit & integration suite (49 tests across 11 files) |
| `npm run format` | Format codebase with Prettier (run inside `frontend/`) |

---

## Forcing Gateway Outcomes (Development Only)

When running `npm run dev`, append `?gateway=` to test specific states deterministically:

- `http://localhost:5173/?gateway=success` — Forces a ~2s success response
- `http://localhost:5173/?gateway=failed` — Forces a ~2s issuer/API failure response
- `http://localhost:5173/?gateway=timeout` — Forces an 8s gateway delay so the 6s `AbortController` triggers a timeout

*(Ignored in production builds.)*

---

## Testing Coverage

The Vitest + React Testing Library suite (**11 test files, 49 tests**) verifies:
- Every validator boundary (cardholder name, Visa/Mastercard/Amex prefixes & lengths, Luhn check, `MM/YY` & `MM/YYYY` expiry bounds, dynamic CVV length, decimal amount limits).
- Minor-unit currency formatting (`INR` / `USD`) and RFC 4122 UUID generation (with `crypto.getRandomValues` fallback).
- All 3 `mockGateway` outcomes, immediate/mid-flight `AbortError` handling, and timer cleanup.
- `paymentStore` 6s abort, 3s slow-request flag, 3-attempt cap, idempotent single-record upsert, double-submit guard, offline abort, and storage-blocked fallback.
- `transactionService` corrupted JSON resilience, stale `>10s` processing reconciliation, and verification that CVV and full card numbers are never written to `localStorage`.
- UI integration for blur-then-live errors, CardPreview CVV exclusion, focus management, history links, empty/not-found states, and `ErrorBoundary`.

---

## Assumptions & Deployment Notes

- **Simulated Backend:** Gateway responses are simulated client-side with `setTimeout`; no real payment processor or network charge occurs. The monorepo layout (`frontend/`) is structured so a `backend/` service (e.g., `POST /api/pay`) can be added alongside it cleanly.
- **Currency Selection:** Switching between `INR` and `USD` updates locale formatting only without currency conversion.
- **Vercel SPA Routing:** Root `vercel.json` builds `frontend/dist` and rewrites all routes (`/history`, `/history/:id`) to `/index.html` so direct visits and page refreshes work in production.
