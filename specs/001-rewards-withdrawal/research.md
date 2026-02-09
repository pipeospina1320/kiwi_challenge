# Research: Rewards Withdrawal

**Feature Branch**: `001-rewards-withdrawal`
**Created**: 2026-02-07

## R1: Next.js App Router for Multi-Step Withdrawal Flow

**Decision**: Use Next.js App Router with file-based routing for the withdrawal flow screens.

**Rationale**: The 5 design screens map naturally to URL-based routes (`/rewards`, `/rewards/withdraw`, `/rewards/withdraw/select-account`, `/rewards/withdraw/confirm`, `/rewards/withdraw/success`). App Router provides built-in layouts, loading states, and error boundaries per route segment, which simplifies implementing the UX requirements (loading spinners, error handling). Server components for data fetching and client components for interactive elements.

**Alternatives considered**:
- Pages Router: Older pattern, less granular loading/error handling per route segment.
- Single-page with client-side state machine: Would avoid URL-based navigation but loses browser back button support, shareable URLs, and built-in loading states.

## R2: Zustand for Withdrawal Flow State

**Decision**: Use Zustand for managing the withdrawal flow state (selected bank account, withdrawal amount, flow step).

**Rationale**: The withdrawal flow spans multiple pages and needs shared state (selected account persists from selection screen to confirmation screen). Zustand is lightweight (~1KB), requires no providers/context wrappers, and integrates naturally with Next.js App Router client components. The store is scoped to the withdrawal flow only — the rewards overview fetches data directly from the API.

**Alternatives considered**:
- React Context: Would work but requires provider wrapping and re-renders all consumers on any state change.
- URL search params: Good for simple values but awkward for complex objects like bank account details.
- Redux: Overly complex for this scope — one store with ~3 fields.

## R3: NestJS Module Structure for Rewards API

**Decision**: Single `rewards` module in NestJS handling all reward-related endpoints (balance, transactions, bank accounts, withdrawals).

**Rationale**: NestJS modules enforce dependency injection and separation of concerns. A single rewards module keeps related functionality together while the DI container handles service dependencies. The `users` module is minimal — just enough to identify the requesting user. TypeORM entities live within the module for co-location.

**Alternatives considered**:
- Separate modules per entity (transactions module, withdrawals module, bank-accounts module): Over-engineered for this scope. Would require cross-module imports for shared logic.
- Express.js with manual DI: Would work but NestJS provides structure, validation pipes, and testing utilities out of the box.

## R4: TypeORM with PostgreSQL for Data Persistence

**Decision**: TypeORM 0.3+ with PostgreSQL, using the Active Record pattern for entities.

**Rationale**: TypeORM integrates natively with NestJS via `@nestjs/typeorm`. PostgreSQL provides reliable ACID transactions for financial operations (withdrawal processing requires atomically deducting User.balance and inserting a Transaction record). The entity schema maps directly to the domain model defined in the spec (User with balance field, Transaction, WithdrawalMethod, Withdrawal). Migrations support schema versioning.

**Alternatives considered**:
- Prisma: Good DX but the user specifically requested TypeORM.
- MikroORM: Less NestJS ecosystem support compared to TypeORM.
- SQLite: Suitable for dev but PostgreSQL was specifically requested.

## R5: Withdrawal Cooldown Enforcement

**Decision**: Enforce the same-amount cooldown server-side in the rewards service. The frontend displays the warning message always (as shown in designs) but does not enforce timing — the backend rejects requests that violate the cooldown.

**Rationale**: Financial operations must be validated server-side. The UI shows the warning proactively (per designs), and the backend returns a 429 Too Many Requests with a clear error message if the cooldown is violated. Default cooldown: 5 minutes for same-amount withdrawals.

**Alternatives considered**:
- Frontend-only enforcement: Insecure — users could bypass with direct API calls.
- No cooldown: The designs explicitly show a cooldown warning, indicating it's a business requirement.

## R6: Currency and Date Formatting

**Decision**: Use `Intl.NumberFormat` for currency (USD, 2 decimals, $ symbol) and `Intl.DateTimeFormat` for dates in Spanish locale (`es`). All formatting happens in a shared `format.ts` utility.

**Rationale**: Native browser APIs, no external dependencies. The designs show consistent formatting: "$15.00" for amounts, "Septiembre 20, 2025" for dates, month names as group headers.

**Alternatives considered**:
- date-fns / dayjs: Additional dependency for something the platform provides natively.
- Server-side formatting: Would work but client-side formatting adapts to user locale if needed in the future.

## R7: API Error Handling Strategy

**Decision**: Backend returns consistent error responses using NestJS exception filters. Format: `{ statusCode, message, error }`. Frontend displays user-friendly Spanish error messages mapped from error codes.

**Rationale**: The spec requires user-friendly error messages and retry capability. Consistent error format allows the frontend to map backend errors to Spanish UI messages. The withdrawal endpoint specifically needs to handle: insufficient balance, cooldown violation, invalid bank account, and network failures.

**Alternatives considered**:
- Backend returns localized messages directly: Couples backend to UI language, harder to maintain.
- Generic error page: Doesn't meet the UX requirement for contextual error messages.
