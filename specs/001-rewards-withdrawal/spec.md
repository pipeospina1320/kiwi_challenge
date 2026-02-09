# Feature Specification: Rewards Withdrawal

**Feature Branch**: `001-rewards-withdrawal`
**Created**: 2026-02-07
**Status**: Draft
**Input**: User description: "Build a rewards web page based on the screens found in the designs/ folder"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Rewards Overview (Priority: P1)

A user opens the Rewards page and sees their accumulated balance displayed prominently at the top. Below the balance, they see a chronological history of all reward transactions grouped by month. Each transaction shows the type (referral bonus, cashback, withdrawal to bank account, withdrawal to ATH Móvil), the date, and the amount (positive for earnings, negative for withdrawals). The user can quickly understand how much they've earned and how their balance has changed over time.

**Why this priority**: This is the foundational view that all other interactions depend on. Without seeing their balance and history, users cannot make informed withdrawal decisions.

**Independent Test**: Can be fully tested by loading the Rewards page with sample transaction data and verifying the balance display and transaction list render correctly.

**Acceptance Scenarios**:

1. **Given** a user with an accumulated reward balance, **When** they navigate to the Rewards page, **Then** they see their current accumulated balance displayed prominently (e.g., "$15.00") with a label "Monto acumulado".
2. **Given** a user with reward transactions, **When** they view the Rewards page, **Then** transactions are grouped by month (e.g., "Septiembre 2025", "Agosto 2025") in reverse chronological order.
3. **Given** a transaction entry, **When** it is displayed, **Then** it shows an icon indicating the type, a title (e.g., "Bono de referido", "Cashback", "Retiro a cuenta", "Retiro a ATH Móvil"), the date, and the amount with a sign indicator (green "+$15.00" for earnings, dark "-$15.00" for withdrawals).
4. **Given** a user with a positive balance, **When** they view the balance card, **Then** a "Retirar →" button is visible and enabled.
5. **Given** a user with a $0.00 balance, **When** they view the balance card, **Then** the "Retirar →" button is disabled or hidden.

---

### User Story 2 - Withdraw Rewards to Bank Account (Priority: P1)

A user taps the "Retirar →" button from the overview screen. They are taken to a withdrawal screen that displays the total amount to withdraw. The user must select a withdrawal method (bank account) from a list of their registered bank accounts. Once a method is selected, the page title changes to "Retirar tus fondos" and the "Retirar fondos" button becomes active. A warning notice informs the user they must wait a few minutes before making another withdrawal for the same amount. Upon tapping "Retirar fondos", the withdrawal is processed and a success screen is displayed confirming the funds were sent to the selected bank account, with a notice about processing time in business days. The user can then return to the Rewards overview.

**Why this priority**: This is the core value-driving action of the feature — users need to be able to actually withdraw their earned rewards.

**Independent Test**: Can be fully tested by initiating a withdrawal, selecting a bank account, confirming, and verifying the success screen appears with the correct account details.

**Acceptance Scenarios**:

1. **Given** a user taps "Retirar →", **When** the withdrawal screen loads, **Then** they see the heading "Elige tu método de retiro", the total amount to withdraw displayed prominently, and a selector labeled "Selecciona tu método de retiro" with a placeholder "Seleccionar".
2. **Given** a user is on the withdrawal method screen, **When** they tap the method selector, **Then** they see a list of their registered bank accounts, each showing a bank icon and account identifier (e.g., "Cuenta {number}").
3. **Given** a user has not yet selected a withdrawal method, **When** they view the withdrawal screen, **Then** the "Retirar fondos" button is disabled (grayed out).
4. **Given** a user has selected a bank account, **When** they return to the withdrawal screen, **Then** the page title changes to "Retirar tus fondos", the selected account is displayed in the method selector, and the "Retirar fondos" button becomes active (highlighted in cyan/blue).
5. **Given** a user taps the active "Retirar fondos" button, **When** the withdrawal is processed successfully, **Then** a success screen is displayed with a checkmark icon, the message "¡Tu retiro fue exitoso!", a confirmation message mentioning the bank account ending digits, a notice about business days for processing, and a "Regresar a Rewards" button.
6. **Given** a user is on the success screen, **When** they tap "Regresar a Rewards", **Then** they are returned to the Rewards overview with the updated balance and a new withdrawal transaction in the history.
7. **Given** a user is on the withdrawal screen, **When** they view the informational notice, **Then** they see a warning: "Debes esperar unos minutos antes de realizar otro retiro con el mismo monto."

---

### User Story 3 - Navigate Back During Withdrawal (Priority: P2)

A user who has started the withdrawal process can navigate back at any step using the back arrow button. This allows them to cancel or reconsider without completing the withdrawal.

**Why this priority**: Navigation is essential for usability but is a supporting feature to the core withdrawal flow.

**Independent Test**: Can be tested by starting the withdrawal flow, then tapping the back button at each step and verifying the user returns to the previous screen without any side effects.

**Acceptance Scenarios**:

1. **Given** a user is on the withdrawal method selection screen, **When** they tap the back arrow, **Then** they return to the Rewards overview without any changes.
2. **Given** a user is on the bank account selection screen, **When** they tap the back arrow, **Then** they return to the withdrawal method screen.
3. **Given** a user is on the withdrawal confirmation screen (with a selected account), **When** they tap the back arrow, **Then** they return to the previous screen without processing any withdrawal.

---

### Edge Cases

- What happens when the user has no registered bank accounts? The withdrawal method selector should indicate no accounts are available and guide the user to add one.
- What happens when the withdrawal request fails (e.g., network error)? The system should display a user-friendly error message and allow the user to retry.
- What happens when the user tries to withdraw again within the cooldown period for the same amount? The system should prevent the withdrawal and display the cooldown warning message.
- What happens when the accumulated balance changes between viewing and confirming the withdrawal (e.g., a new reward arrives)? The system should use the balance at the time of confirmation and inform the user if it has changed.
- What happens when the user has multiple bank accounts? The system should list all accounts and allow selection of any one.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display the user's accumulated reward balance on the Rewards overview page.
- **FR-002**: System MUST display a chronological transaction history grouped by month, showing transaction type, date, and amount.
- **FR-003**: System MUST differentiate reward earnings (positive amounts in green) from withdrawals (negative amounts in dark color) visually.
- **FR-004**: System MUST support the following transaction types: "Bono de referido" (referral bonus), "Cashback", "Retiro a cuenta" (bank account withdrawal), and "Retiro a ATH Móvil" (mobile payment withdrawal).
- **FR-005**: System MUST allow users to initiate a withdrawal of their full accumulated balance via a "Retirar →" button.
- **FR-006**: System MUST present a withdrawal method selection screen where users can choose from their registered bank accounts.
- **FR-007**: System MUST disable the "Retirar fondos" button until a withdrawal method is selected.
- **FR-008**: System MUST display a success confirmation screen after a successful withdrawal, showing the destination account details and a processing time notice.
- **FR-009**: System MUST display a warning notice about the cooldown period for consecutive withdrawals of the same amount.
- **FR-010**: System MUST allow users to navigate back at any point during the withdrawal flow without processing a withdrawal.
- **FR-011**: System MUST update the balance and transaction history after a successful withdrawal.
- **FR-012**: System MUST provide a "Regresar a Rewards" button on the success screen to return to the overview.
- **FR-013**: System MUST display the page in Spanish as the primary language.

### Key Entities

- **Reward Balance**: Represents the user's total accumulated reward amount available for withdrawal. Key attributes: current amount, currency (USD).
- **Reward Transaction**: An individual reward event (earning or withdrawal). Key attributes: type (referral bonus, cashback, bank withdrawal, ATH Móvil withdrawal), amount, date, description.
- **Withdrawal Method**: A registered withdrawal method linked to the user for receiving withdrawals. Key attributes: account number, display name, method type.
- **Withdrawal Request**: A user-initiated request to transfer the accumulated balance to a selected withdrawal method. Key attributes: amount, destination method, status, timestamp.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can view their reward balance and transaction history within 2 seconds of opening the Rewards page.
- **SC-002**: Users can complete a full withdrawal flow (from tapping "Retirar" to seeing the success screen) in under 60 seconds.
- **SC-003**: 95% of users can successfully complete their first withdrawal without errors or confusion.
- **SC-004**: The withdrawal success screen clearly communicates processing time expectations, reducing support inquiries related to "where is my money" by providing upfront information.
- **SC-005**: Transaction history is displayed accurately, with amounts matching the user's actual reward activity.
- **SC-006**: The page is fully functional on mobile devices, matching the design layouts provided.

## Assumptions

- The withdrawal always transfers the **full accumulated balance** — partial withdrawals are not supported based on the designs (the amount is always the total balance).
- Currency is USD, displayed with the "$" symbol and two decimal places.
- The withdrawal cooldown for same-amount transactions is enforced server-side; the UI only displays the warning message.
- Withdrawal methods are pre-registered elsewhere in the application; this feature does not include adding new withdrawal methods.
- "ATH Móvil" is a withdrawal method that appears in transaction history but the designs only show bank account selection for new withdrawals.
- The processing time for bank transfers is measured in business days and is a configurable value (shown as `{days}` in designs).
- The application requires user authentication, which is handled outside the scope of this feature.
