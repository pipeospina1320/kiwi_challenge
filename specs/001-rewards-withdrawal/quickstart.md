# Quickstart: Rewards Withdrawal

**Feature Branch**: `001-rewards-withdrawal`

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+ running locally (or via Docker)
- Git

## Setup

### 1. Clone and checkout

```bash
git clone <repo-url>
cd kiwi-challenge
git checkout 001-rewards-withdrawal
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=kiwi_rewards
PORT=3001
WITHDRAWAL_COOLDOWN_MINUTES=5
WITHDRAWAL_PROCESSING_DAYS=3
```

Set up the database:

```bash
# Create the database
createdb kiwi_rewards

# Run migrations
npm run migration:run

# Seed sample data
npm run seed
```

Start the backend:

```bash
npm run start:dev
```

Backend runs at `http://localhost:3001`.

### 3. Frontend setup

```bash
cd frontend
npm install
```

Create a `.env.local` file in `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:3000`.

### 4. Verify

Open `http://localhost:3000/rewards` in a mobile-width browser window (or use device emulation). You should see the rewards overview with sample data.

## Running Tests

### Backend

```bash
cd backend
npm run test          # Unit tests
npm run test:e2e      # End-to-end API tests
```

### Frontend

```bash
cd frontend
npm run test          # Component and store tests
```

## Common Issues

- **Database connection refused**: Ensure PostgreSQL is running on port 5432 with the credentials in `.env`.
- **CORS errors**: The backend configures CORS to allow `http://localhost:3000`. If using a different frontend port, update `main.ts`.
- **Blank rewards page**: Check that seed data was loaded (`npm run seed`). Verify the API responds at `http://localhost:3001/api/users/{userId}/rewards/balance`.
- **No withdrawal methods**: Ensure seed data includes withdrawal methods. Verify at `http://localhost:3001/api/users/{userId}/withdrawal-methods`.
