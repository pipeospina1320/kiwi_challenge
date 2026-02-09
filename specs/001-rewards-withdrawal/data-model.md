# Data Model: Rewards Withdrawal

**Feature Branch**: `001-rewards-withdrawal`
**Created**: 2026-02-07
**Storage**: PostgreSQL 15+ via TypeORM

## Entities

### User

Represents a rewards account holder. Minimal entity for this feature — authentication is handled externally.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, auto-generated | Unique identifier |
| email | string | unique, not null | User email address |
| name | string | not null | Display name |
| balance | decimal(10,6) | not null, default 0 | Current rewards balance |
| created_at | timestamp | not null, default now | Account creation time |
| updated_at | timestamp | not null, auto-update | Last update time |

**Relationships**:
- Has many `Transaction`
- Has many `WithdrawalMethod`
- Has many `Withdrawal`

---

### Transaction

A record of any balance change — both earnings (referral bonus, cashback) and debits (withdrawals).

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, auto-generated | Unique identifier |
| user_id | UUID | FK → User, not null, indexed | Owner of this transaction |
| type | enum | not null | One of: `referral_bonus`, `cashback`, `bank_withdrawal`, `ath_movil_withdrawal` |
| amount | decimal(10,2) | not null | Positive for earnings, negative for withdrawals |
| description | string | not null | Display label (e.g., "Bono de referido") |
| created_at | timestamp | not null, default now, indexed | Transaction date |

**Relationships**:
- Belongs to `User`
- Optionally references `Withdrawal` (for withdrawal-type transactions)

**Indexes**:
- `(user_id, created_at DESC)` — for paginated transaction history sorted by date

**Notes**:
- Transaction amounts use `decimal(10,2)` to avoid floating-point precision issues with currency.
- When a transaction is created, the `User.balance` field must be updated accordingly (incremented for earnings, decremented for withdrawals).

---

### WithdrawalMethod

A withdrawal method linked to a user for receiving reward withdrawals (e.g., bank account).

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, auto-generated | Unique identifier |
| user_id | UUID | FK → User, not null, indexed | Owner of this method |
| account_number | string | not null | Account number or identifier |
| name | string | not null | Display name for the method (e.g., "Cuenta 1234") |
| type | string | not null | Method type (e.g., "bank_account", "ath_movil") |
| is_active | boolean | not null, default true | Whether method is available for withdrawals |
| created_at | timestamp | not null, default now | When the method was linked |

**Relationships**:
- Belongs to `User`
- Has many `Withdrawal`

---

### Withdrawal

A request to transfer accumulated rewards to a withdrawal method.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, auto-generated | Unique identifier |
| user_id | UUID | FK → User, not null, indexed | Requesting user |
| withdrawal_method_id | UUID | FK → WithdrawalMethod, not null | Destination method |
| amount | decimal(10,2) | not null, > 0 | Withdrawal amount |
| status | enum | not null, default `pending` | One of: `pending`, `processing`, `completed`, `failed` |
| processing_days | integer | not null, default 3 | Estimated business days for transfer |
| created_at | timestamp | not null, default now, indexed | Request time |
| completed_at | timestamp | nullable | When the transfer completed |

**Relationships**:
- Belongs to `User`
- Belongs to `WithdrawalMethod`
- Creates a corresponding `Transaction` with negative amount upon creation

**Indexes**:
- `(user_id, created_at DESC)` — for checking cooldown on recent withdrawals
- `(user_id, amount, created_at DESC)` — for same-amount cooldown check

**State Transitions**:
```
pending → processing → completed
                    → failed
```

**Business Rules**:
- Withdrawal amount must equal the user's current accumulated balance (full withdrawal only)
- A cooldown of 5 minutes applies between withdrawals of the same amount
- Creating a withdrawal atomically deducts the `User.balance` and inserts a negative transaction in a single database transaction

## Entity Relationship Diagram

```
┌──────────┐       ┌───────────────┐       ┌───────────────────┐
│   User   │──1:N──│  Transaction  │       │ WithdrawalMethod  │
│          │       │               │       │                   │
│ id       │       │ id            │       │ id                │
│ email    │       │ user_id (FK)  │       │ user_id (FK)      │
│ name     │       │ type          │       │ account_number    │
│ balance  │       │ amount        │       │ name              │
│          │──1:N──│ description   │       │ type              │
│          │       │ created_at    │       │ is_active         │
│          │       └───────────────┘       └────────┬──────────┘
│          │                                        │
│          │──1:N──┌──────────────┐                 │
│          │       │  Withdrawal  │──N:1────────────┘
│          │       │              │
│          │       │ id           │
│          │       │ user_id (FK) │
│          │       │ method_id    │
│          │       │ amount       │
│          │       │ status       │
│          │       │ proc_days    │
└──────────┘       └──────────────┘
```

## Seed Data

For development and testing, seed the database with:

- 1 user (id: predefined UUID, balance: 15.00)
- 2 withdrawal methods linked to the user (both bank account type)
- 5 transactions spanning 3 months:
  - July 2025: Cashback +$15.00, Referral bonus +$15.00
  - August 2025: ATH Móvil withdrawal -$15.00
  - September 2025: Referral bonus +$15.00, Bank withdrawal -$15.00
- Current accumulated balance: $15.00
