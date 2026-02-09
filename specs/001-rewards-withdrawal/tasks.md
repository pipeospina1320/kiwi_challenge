# Tasks: Rewards Withdrawal

**Input**: Design documents from `/specs/001-rewards-withdrawal/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/api.yaml, research.md, quickstart.md

**Tests**: Included — unit tests for backend services, component tests for frontend, e2e API tests.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story. Tests are written FIRST within each phase, then implementation follows.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/`
- **Backend tests**: `backend/test/` (e2e), `backend/src/**/*.spec.ts` (unit)
- **Frontend tests**: `frontend/__tests__/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for both frontend and backend

- [x] T001 Initialize NestJS backend project with TypeORM, PostgreSQL, class-validator, and class-transformer dependencies in `backend/`
- [x] T002 Initialize Next.js 14+ frontend project with Zustand, Jest, and React Testing Library dependencies in `frontend/`
- [x] T003 [P] Configure backend environment variables and database connection in `backend/src/config/database.config.ts` and `backend/src/config/app.config.ts`
- [x] T004 [P] Configure frontend environment variables and API base URL in `frontend/.env.local` and `frontend/src/services/api.ts`
- [x] T005 [P] Create shared TypeScript interfaces (Transaction, WithdrawalMethod, Withdrawal, BalanceResponse, TransactionGroup, etc.) in `frontend/src/types/index.ts`
- [x] T006 [P] Create currency and date formatting utilities (USD with `$` symbol, Spanish locale dates, month grouping labels) in `frontend/src/lib/format.ts`
- [x] T007 [P] Configure Jest for backend unit tests in `backend/package.json` and `backend/tsconfig.spec.json`
- [x] T008 [P] Configure Jest + React Testing Library for frontend component tests in `frontend/jest.config.js` and `frontend/jest.setup.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**WARNING**: No user story work can begin until this phase is complete

- [x] T009 Create User entity with `id`, `email`, `name`, `balance` (decimal 10,6), `created_at`, `updated_at` in `backend/src/users/entities/user.entity.ts`
- [x] T010 [P] Create Transaction entity with `id`, `user_id`, `type` (enum), `amount`, `description`, `created_at` in `backend/src/rewards/entities/transaction.entity.ts`
- [x] T011 [P] Create WithdrawalMethod entity with `id`, `user_id`, `account_number`, `name`, `type`, `is_active`, `created_at` in `backend/src/rewards/entities/withdrawal-method.entity.ts`
- [x] T012 [P] Create Withdrawal entity with `id`, `user_id`, `withdrawal_method_id`, `amount`, `status` (enum), `processing_days`, `created_at`, `completed_at` in `backend/src/rewards/entities/withdrawal.entity.ts`
- [x] T013 Create UsersModule and UsersService with `findOne(id)` method in `backend/src/users/users.module.ts` and `backend/src/users/users.service.ts`
- [x] T014 Create RewardsModule importing UsersModule and registering all entities in `backend/src/rewards/rewards.module.ts`
- [x] T015 Configure AppModule with TypeORM, UsersModule, and RewardsModule in `backend/src/app.module.ts`
- [x] T016 Configure CORS for `http://localhost:3000` and global validation pipe in `backend/src/main.ts`
- [x] T017 Create database seed script with 1 user (balance: 15.00), 2 withdrawal methods, and 5 transactions per data-model.md seed data in `backend/src/seed.ts`
- [x] T018 Create Next.js root layout with Spanish lang attribute and global styles in `frontend/src/app/layout.tsx`
- [x] T019 [P] Create reusable UI components: Button (primary/disabled states), Card, InfoBanner (warning icon + text), BackButton (back arrow navigation) in `frontend/src/components/ui/Button.tsx`, `frontend/src/components/ui/Card.tsx`, `frontend/src/components/ui/InfoBanner.tsx`, `frontend/src/components/ui/BackButton.tsx`

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — View Rewards Overview (Priority: P1) MVP

**Goal**: User opens the Rewards page and sees their accumulated balance with a "Retirar" button and chronological transaction history grouped by month

**Independent Test**: Load `/rewards` page with seed data and verify balance card shows "$15.00" with "Monto acumulado" label, transactions grouped by month in reverse chronological order, earnings in green and withdrawals in dark color

### Tests — US1

> **Write these tests FIRST, ensure they FAIL before implementation**

- [x] T020 [P] [US1] Write unit test for RewardsService.getBalance — verify it returns user balance and currency from User entity in `backend/src/rewards/rewards.service.spec.ts`
- [x] T021 [P] [US1] Write unit test for RewardsService.getTransactions — verify it returns transactions grouped by month in descending order with Spanish labels in `backend/src/rewards/rewards.service.spec.ts`
- [x] T022 [P] [US1] Write e2e test for `GET /api/users/:userId/rewards/balance` — verify 200 response with `{ balance, currency }` and 404 for invalid user in `backend/test/rewards.e2e-spec.ts`
- [x] T023 [P] [US1] Write e2e test for `GET /api/users/:userId/rewards/transactions` — verify 200 response with grouped transactions and 404 for invalid user in `backend/test/rewards.e2e-spec.ts`
- [x] T024 [P] [US1] Write component test for BalanceCard — verify it renders balance, "Monto acumulado" label, enabled "Retirar →" button when balance > 0, disabled button when balance is 0 in `frontend/__tests__/components/BalanceCard.test.tsx`
- [x] T025 [P] [US1] Write component test for TransactionList — verify it renders month groups in order, displays correct icons per type, shows green amounts for earnings and dark for withdrawals in `frontend/__tests__/components/TransactionList.test.tsx`

### Backend — US1

- [x] T026 [US1] Implement `GET /api/users/:userId/rewards/balance` endpoint returning `{ balance, currency }` from User.balance in `backend/src/rewards/rewards.controller.ts` and `backend/src/rewards/rewards.service.ts`
- [x] T027 [US1] Implement `GET /api/users/:userId/rewards/transactions` endpoint returning transactions grouped by month with Spanish labels (e.g., "Septiembre 2025") in `backend/src/rewards/rewards.controller.ts` and `backend/src/rewards/rewards.service.ts`

### Frontend — US1

- [x] T028 [P] [US1] Create BalanceCard component displaying "Monto acumulado", formatted balance (e.g., "$15.00"), and "Retirar →" button (disabled when balance is 0) in `frontend/src/components/rewards/BalanceCard.tsx`
- [x] T029 [P] [US1] Create TransactionIcon component rendering different icons per transaction type (referral_bonus, cashback, bank_withdrawal, ath_movil_withdrawal) in `frontend/src/components/rewards/TransactionIcon.tsx`
- [x] T030 [P] [US1] Create TransactionItem component displaying icon, title, date, and colored amount (green "+$15.00" for positive, dark "-$15.00" for negative) in `frontend/src/components/rewards/TransactionItem.tsx`
- [x] T031 [US1] Create MonthGroup component rendering a month label header (e.g., "Septiembre 2025") followed by a list of TransactionItem components in `frontend/src/components/rewards/MonthGroup.tsx`
- [x] T032 [US1] Create TransactionList component that takes grouped transaction data and renders MonthGroup components in reverse chronological order in `frontend/src/components/rewards/TransactionList.tsx`
- [x] T033 [US1] Create API service functions `fetchBalance(userId)` and `fetchTransactions(userId)` in `frontend/src/services/api.ts`
- [x] T034 [US1] Implement Rewards overview page at `frontend/src/app/rewards/page.tsx` — fetch balance and transactions, render BalanceCard and TransactionList, add loading state
- [x] T035 [US1] Create root page redirect from `/` to `/rewards` in `frontend/src/app/page.tsx`
- [x] T036 [US1] Run US1 tests and verify all pass — backend unit + e2e tests for balance and transactions endpoints, frontend component tests for BalanceCard and TransactionList

**Checkpoint**: Rewards overview page is fully functional — user can see balance and transaction history. All US1 tests pass.

---

## Phase 4: User Story 2 — Withdraw Rewards to Bank Account (Priority: P1)

**Goal**: User taps "Retirar →", selects a withdrawal method from their accounts, confirms the withdrawal, sees a success screen, and returns to the updated overview

**Independent Test**: Tap "Retirar →" from overview, verify withdrawal screen shows total amount, select a bank account, confirm the "Retirar fondos" button becomes active, submit, verify success screen with account details and processing days notice, tap "Regresar a Rewards" and verify updated balance

### Tests — US2

> **Write these tests FIRST, ensure they FAIL before implementation**

- [x] T037 [P] [US2] Write unit test for RewardsService.getWithdrawalMethods — verify it returns only active methods for the user in `backend/src/rewards/rewards.service.spec.ts`
- [x] T038 [P] [US2] Write unit test for RewardsService.createWithdrawal — verify it deducts User.balance, creates Transaction + Withdrawal records atomically, rejects when balance is 0, rejects when cooldown is active (same amount within 5 min) in `backend/src/rewards/rewards.service.spec.ts`
- [x] T039 [P] [US2] Write e2e test for `GET /api/users/:userId/withdrawal-methods` — verify 200 response with list of methods in `backend/test/rewards.e2e-spec.ts`
- [x] T040 [P] [US2] Write e2e test for `POST /api/users/:userId/rewards/withdrawals` — verify 201 on success with WithdrawalResponse, 400 for insufficient balance, 429 for cooldown violation, 404 for invalid method in `backend/test/rewards.e2e-spec.ts`
- [x] T041 [P] [US2] Write store test for withdrawal-store — verify setMethod, setAmount, setResult, reset actions update state correctly in `frontend/__tests__/stores/withdrawal-store.test.ts`
- [x] T042 [P] [US2] Write component test for WithdrawalFlow — verify "Retirar fondos" button is disabled without selection and enabled with selection, verify success screen renders correct data in `frontend/__tests__/components/WithdrawalFlow.test.tsx`

### Backend — US2

- [x] T043 [US2] Implement `GET /api/users/:userId/withdrawal-methods` endpoint returning active methods with `{ id, name, type }` in `backend/src/rewards/rewards.controller.ts` and `backend/src/rewards/rewards.service.ts`
- [x] T044 [US2] Create CreateWithdrawalDto with `withdrawalMethodId` (UUID, required) validation in `backend/src/rewards/dto/create-withdrawal.dto.ts`
- [x] T045 [US2] Create WithdrawalResponseDto mapping withdrawal + method data for the API response in `backend/src/rewards/dto/withdrawal-response.dto.ts`
- [x] T046 [US2] Implement `POST /api/users/:userId/rewards/withdrawals` endpoint — validate balance > 0, check cooldown (5 min for same amount), atomically deduct User.balance and create Transaction + Withdrawal records, return WithdrawalResponse in `backend/src/rewards/rewards.controller.ts` and `backend/src/rewards/rewards.service.ts`

### Frontend — US2

- [x] T047 [US2] Create Zustand withdrawal store with state: `selectedMethod`, `withdrawalAmount`, `withdrawalResult` and actions: `setMethod`, `setAmount`, `setResult`, `reset` in `frontend/src/stores/withdrawal-store.ts`
- [x] T048 [US2] Create API service functions `fetchWithdrawalMethods(userId)` and `createWithdrawal(userId, methodId)` in `frontend/src/services/api.ts`
- [x] T049 [P] [US2] Create MethodSelector component — shows selected method name or "Seleccionar" placeholder, clickable to navigate to account selection in `frontend/src/components/withdrawal/MethodSelector.tsx`
- [x] T050 [P] [US2] Create WithdrawalMethodItem component — displays bank icon and method name (e.g., "Cuenta {number}") with selection behavior in `frontend/src/components/withdrawal/WithdrawalMethodItem.tsx`
- [x] T051 [US2] Create WithdrawalMethodList component — renders list of WithdrawalMethodItem components, calls store `setMethod` on selection in `frontend/src/components/withdrawal/WithdrawalMethodList.tsx`
- [x] T052 [US2] Create WithdrawalSummary component — shows "Monto total a retirar" with amount, InfoBanner with cooldown warning, and "Retirar fondos" button (disabled until method selected, cyan when active) in `frontend/src/components/withdrawal/WithdrawalSummary.tsx`
- [x] T053 [US2] Create SuccessConfirmation component — checkmark icon, "Tu retiro fue exitoso!" heading, confirmation message with account ending digits, InfoBanner with processing days notice, "Regresar a Rewards" button in `frontend/src/components/withdrawal/SuccessConfirmation.tsx`
- [x] T054 [US2] Implement withdrawal method selection page at `frontend/src/app/rewards/withdraw/page.tsx` — heading "Elige tu metodo de retiro" (changes to "Retirar tus fondos" when method selected), MethodSelector, WithdrawalSummary, loading state
- [x] T055 [US2] Implement bank account selection page at `frontend/src/app/rewards/withdraw/select-account/page.tsx` — heading "Elige tu metodo de retiro", WithdrawalMethodList fetching methods from API, "Continuar" button (disabled until selection)
- [x] T056 [US2] Implement withdrawal confirmation page at `frontend/src/app/rewards/withdraw/confirm/page.tsx` — show selected method, amount, submit withdrawal via API, handle errors (400 insufficient balance, 429 cooldown) with Spanish error messages, navigate to success on 201
- [x] T057 [US2] Implement success page at `frontend/src/app/rewards/withdraw/success/page.tsx` — render SuccessConfirmation with data from store, "Regresar a Rewards" navigates to `/rewards` and resets store
- [x] T058 [US2] Run US2 tests and verify all pass — backend unit + e2e tests for withdrawal-methods and withdrawals endpoints, frontend store and component tests

**Checkpoint**: Full withdrawal flow works end-to-end — balance updates after successful withdrawal. All US2 tests pass.

---

## Phase 5: User Story 3 — Navigate Back During Withdrawal (Priority: P2)

**Goal**: User can navigate back at any step during the withdrawal flow using the back arrow button without side effects

**Independent Test**: Start withdrawal flow, tap back at each screen (method selection, account selection, confirmation), verify user returns to previous screen without any withdrawal being processed or state corruption

### Tests — US3

> **Write these tests FIRST, ensure they FAIL before implementation**

- [x] T059 [P] [US3] Write component test for back navigation — verify BackButton on each withdrawal page navigates to the correct previous page, verify Zustand store state is preserved when navigating within flow and reset when returning to overview in `frontend/__tests__/components/BackNavigation.test.tsx`

### Implementation — US3

- [x] T060 [US3] Add BackButton component to withdrawal method selection page (`frontend/src/app/rewards/withdraw/page.tsx`) — navigates back to `/rewards` without side effects
- [x] T061 [US3] Add BackButton component to bank account selection page (`frontend/src/app/rewards/withdraw/select-account/page.tsx`) — navigates back to `/rewards/withdraw`
- [x] T062 [US3] Add BackButton component to withdrawal confirmation page (`frontend/src/app/rewards/withdraw/confirm/page.tsx`) — navigates back to previous screen without processing withdrawal
- [x] T063 [US3] Ensure Zustand store state is preserved when navigating back (selected method persists) but is reset when navigating back to Rewards overview in `frontend/src/stores/withdrawal-store.ts`
- [x] T064 [US3] Run US3 tests and verify all pass — back navigation component tests

**Checkpoint**: All back navigation works correctly without side effects. All US3 tests pass.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, error handling, and responsive design refinements

- [x] T065 [P] Handle edge case: no registered withdrawal methods — show empty state with guidance message on account selection page in `frontend/src/app/rewards/withdraw/select-account/page.tsx`
- [x] T066 [P] Handle edge case: network errors on all API calls — display user-friendly Spanish error messages with retry option in `frontend/src/services/api.ts` and affected pages
- [x] T067 [P] Handle edge case: 429 cooldown response — display "Debes esperar unos minutos antes de realizar otro retiro con el mismo monto" error on confirmation page in `frontend/src/app/rewards/withdraw/confirm/page.tsx`
- [x] T068 Apply mobile-first responsive styles matching design screens across all pages and components (mobile viewport as primary, card layouts, typography, color scheme with green for earnings, cyan for primary buttons, gray for disabled states)
- [x] T069 Run full test suite — verify all backend unit + e2e tests and all frontend component + store tests pass
- [x] T070 Run quickstart.md validation — verify full setup flow works (backend start, frontend start, seed data, page loads correctly)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational phase completion
- **US2 (Phase 4)**: Depends on Foundational phase completion (recommended after US1 since US2's "Retirar" button lives on the US1 overview page)
- **US3 (Phase 5)**: Depends on US2 completion (back navigation applies to withdrawal flow pages)
- **Polish (Phase 6)**: Depends on US1 + US2 + US3 being complete

### Within Each User Story

- Tests FIRST — write tests that FAIL before implementation
- Backend endpoints before frontend pages that consume them
- Shared components before pages that use them
- Store setup before pages that read/write store state
- Core implementation before integration and edge cases
- Run tests LAST — verify all pass after implementation

### Parallel Opportunities

**Phase 1**: T001 and T002 sequentially, then T003 + T004 + T005 + T006 + T007 + T008 in parallel

**Phase 2**: T009 first (User entity), then T010 + T011 + T012 in parallel (depend on User FK), then T013 → T014 → T015 → T016 sequentially (module wiring), T017 + T018 + T019 in parallel

**Phase 3 (US1)**: T020 + T021 + T022 + T023 + T024 + T025 all in parallel (tests), then T026 + T027 in parallel (backend), then T028 + T029 + T030 in parallel (components), then T031 → T032 → T033 → T034 → T035 sequentially, T036 last (run tests)

**Phase 4 (US2)**: T037 + T038 + T039 + T040 + T041 + T042 all in parallel (tests), then T043 → T044 → T045 → T046 sequentially (backend), then T047 + T048 in parallel (store + API), then T049 + T050 in parallel (components), then T051 → T052 → T053 → T054 → T055 → T056 → T057 sequentially, T058 last (run tests)

**Phase 5 (US3)**: T059 first (test), then T060 + T061 + T062 in parallel, then T063, T064 last (run tests)

**Phase 6**: T065 + T066 + T067 in parallel, then T068, then T069 → T070 sequentially

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (tests first, then implementation)
4. **STOP and VALIDATE**: Run US1 tests, verify balance display, transaction history, grouping by month
5. Deploy/demo — user can see their rewards

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add User Story 1 (tests → implementation → verify) → **MVP** (Rewards overview with balance + history)
3. Add User Story 2 (tests → implementation → verify) → Full withdrawal flow works end-to-end
4. Add User Story 3 (tests → implementation → verify) → Back navigation complete
5. Polish → Edge cases, error handling, responsive design, full test suite

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- Tests are written FIRST within each user story phase, then implementation follows (TDD approach)
- Test verification task at the end of each story confirms all tests pass
- Spanish language UI throughout — all user-facing text in Spanish
- User.balance is a stored field (decimal 10,6) updated atomically with transactions
- Withdrawal always transfers the full balance — no partial withdrawals
- Cooldown (5 min same-amount) is enforced server-side; frontend only shows the warning
- Commit after each task or logical group
