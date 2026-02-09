# Implementation Plan: Rewards Withdrawal

**Branch**: `001-rewards-withdrawal` | **Date**: 2026-02-07 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-rewards-withdrawal/spec.md`

## Summary

Build a rewards web application with a Next.js frontend and NestJS backend. The feature consists of a rewards overview page showing accumulated balance and transaction history, a multi-step withdrawal flow where users select a withdrawal method and confirm, and a success confirmation screen. The backend provides RESTful endpoints for balance, transactions, withdrawal methods, and withdrawal processing, backed by PostgreSQL via TypeORM.

## Technical Context

**Language/Version**: TypeScript 5.x (frontend and backend)
**Primary Dependencies**: Next.js 14+ (App Router), React 18+, Zustand (state management), NestJS 10+, TypeORM 0.3+
**Storage**: PostgreSQL 15+
**Testing**: Jest + React Testing Library (frontend), Jest + Supertest (backend)
**Target Platform**: Web (mobile-first responsive design)
**Project Type**: Web application (frontend + backend)
**Performance Goals**: Page load < 2 seconds, withdrawal flow completion < 60 seconds
**Constraints**: Mobile-first design faithful to Figma screens, Spanish language UI
**Scale/Scope**: Single-user rewards feature, 5 screens, ~15 components, ~6 API endpoints

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. React-First Frontend | PASS | Next.js with React 18+, functional components, hooks |
| II. API-Driven Backend | PASS | NestJS RESTful API, fully decoupled from frontend |
| III. Flexible Persistence | PASS | PostgreSQL via TypeORM with documented schema |
| IV. Pragmatic Testing | PASS | Jest + RTL for components, Supertest for API endpoints |
| V. SOLID & Clean Code | PASS | NestJS enforces DI/modules; frontend uses service layer pattern |
| UX Requirements | PASS | Loading states, error messages, button states, responsive design |

All gates pass. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-rewards-withdrawal/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── api.yaml         # OpenAPI 3.0 specification
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   ├── rewards/
│   │   ├── rewards.module.ts
│   │   ├── rewards.controller.ts
│   │   ├── rewards.service.ts
│   │   ├── dto/
│   │   │   ├── create-withdrawal.dto.ts
│   │   │   └── withdrawal-response.dto.ts
│   │   └── entities/
│   │       ├── transaction.entity.ts
│   │       ├── withdrawal.entity.ts
│   │       └── withdrawal-method.entity.ts
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.service.ts
│   │   └── entities/
│   │       └── user.entity.ts
│   └── config/
│       ├── database.config.ts
│       └── app.config.ts
├── test/
│   ├── rewards.e2e-spec.ts
│   └── jest-e2e.json
├── package.json
├── tsconfig.json
└── nest-cli.json

frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # Redirects to /rewards
│   │   └── rewards/
│   │       ├── page.tsx                # Rewards overview
│   │       └── withdraw/
│   │           ├── page.tsx            # Withdrawal method selection
│   │           ├── confirm/
│   │           │   └── page.tsx        # Withdrawal confirmation
│   │           ├── select-account/
│   │           │   └── page.tsx        # Bank account selection
│   │           └── success/
│   │               └── page.tsx        # Success screen
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── InfoBanner.tsx
│   │   │   └── BackButton.tsx
│   │   ├── rewards/
│   │   │   ├── BalanceCard.tsx
│   │   │   ├── TransactionList.tsx
│   │   │   ├── TransactionItem.tsx
│   │   │   ├── TransactionIcon.tsx
│   │   │   └── MonthGroup.tsx
│   │   └── withdrawal/
│   │       ├── MethodSelector.tsx
│   │       ├── WithdrawalMethodList.tsx
│   │       ├── WithdrawalMethodItem.tsx
│   │       ├── WithdrawalSummary.tsx
│   │       └── SuccessConfirmation.tsx
│   ├── stores/
│   │   └── withdrawal-store.ts         # Zustand store for withdrawal flow
│   ├── services/
│   │   └── api.ts                      # API client functions
│   ├── types/
│   │   └── index.ts                    # Shared TypeScript interfaces
│   └── lib/
│       └── format.ts                   # Currency/date formatting utilities
├── __tests__/
│   ├── components/
│   │   ├── BalanceCard.test.tsx
│   │   ├── TransactionList.test.tsx
│   │   └── WithdrawalFlow.test.tsx
│   └── stores/
│       └── withdrawal-store.test.ts
├── package.json
├── next.config.js
└── tsconfig.json
```

**Structure Decision**: Web application with separate `frontend/` and `backend/` directories. Next.js App Router for file-based routing that maps naturally to the 5 screens. NestJS module-based structure with a `rewards` feature module containing all related controllers, services, and entities. Zustand store scoped to the withdrawal flow state only.
