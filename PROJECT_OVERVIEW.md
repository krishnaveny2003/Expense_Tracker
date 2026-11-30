# Smart Expense Tracker — Project Overview

Last modified: 2026-06-22

This document summarizes the project structure, every frontend page, key JavaScript files and their primary functions, and backend PHP endpoints. It also documents cleanup actions performed (removed JWT helpers and leftover token usage).

---

## High-level

- Root: D:\Xampp\htdocs\Expense_Tracker
- Frontend files: frontend/ (html, js, css, images)
- Backend: backend/ (PHP endpoints, db.php)
- Database: MySQL (configured in backend/db.php)

---

## Cleanup summary (actions performed)

- Removed active JWT usage from the project.
  - `backend/jwt.php` was neutralized and replaced with a no-op placeholder (kept to avoid accidental includes). If you want to remove the file entirely from the repo, delete it manually.
- Removed client-side token storage and Authorization header usage.
  - `frontend/js/login.js` no longer stores a client JWT.
  - `frontend/js/auth.js` authFetch now uses session cookies (credentials: 'same-origin') and does not attach Authorization.
  - All remaining frontend network calls were audited and switched to `fetch(..., credentials: 'same-origin')` where appropriate.
- Fixed server-side reset password regex bug and improved client-side reset password error handling.
- Improved sidebar active-item logic so Transactions stays active for expense/income pages and added immediate visual feedback on button interaction.

---

## Frontend pages (frontend/html)

List of pages and purpose:

- index.html — Entry page (may redirect to login/dashboard depending on environment).
- login.html — User login form. POSTs to backend/login.php.
- register.html — New user registration. POSTs to backend/register.php.
- forgot-password.html — Request password reset. POSTs to backend/forgot_password.php; shows reset link for development.
- reset-password.html — Set a new password (requires `?token=`). POSTs to backend/reset_password.php.
- dashboard.html — Main user dashboard: aggregates, recent transactions, budget alerts, and navigation.
- transactions.html — Transactions list (expenses), buttons to Add Expense / Add Income, manage budgets; JS: frontend/js/transactions.js.
- add-expenses.html — Add Expense form. JS: frontend/js/add-expense.js (form validation and submit to backend/add_expense.php).
- add-income.html — Add Income form. JS: frontend/js/add-income.js (form validation and submit to backend/add_saving.php).
- income.html — Income overview page (lists income entries). Uses frontend/js/income-list.js.
- income-list.html — Alternate list view of incomes (if present).
- report.html — Reports page (charts and monthly summaries). JS: frontend/js/report.js.
- admin-dashboard.html — Admin overview page (admin-only data).
- admin-users.html — Admin user management UI.
- logout.html — Logout confirmation/animation page.
- learn-more.html — Static information page (optional documentation).


## Key frontend JavaScript files and responsibilities (frontend/js)

- auth.js
  - Checks session status via backend/check_auth.php on page load.
  - Exposes `authFetch(url, opts)` (wrapper that ensures credentials:'same-origin').
  - Exposes `doLogout()` helper to call backend/logout.php and redirect to login.
  - Adds sidebar navigation handlers and active-state detection logic (dashboard, transactions, reports, income, admin pages).

- login.js
  - Handles login form submission to backend/login.php.
  - Redirects user to dashboard or admin-users on success.

- register.js
  - Handles user registration form and POST to backend/register.php.

- add-expense.js
  - Client-side validation for expense form (title length, amount positive, date sanity, notes length).
  - Submits expense to backend/add_expense.php via fetch with credentials.

- add-income.js
  - Client-side validation for income form, normalizes amounts, submits to backend/add_saving.php.

- transactions.js
  - Loads expenses via backend/get_expenses.php, manages editing, deleting (update_expense.php, delete_expense.php), budgets (set_budgets_bulk.php), and rendering of alerts.

- income-list.js
  - Loads incomes via backend/get_income.php, renders list, edit/delete (update_saving.php, delete_saving.php).

- dashboard.js
  - Loads aggregates (get_expenses.php, get_income.php, get_budgets.php), computes totals and net balance and updates dashboard cards.

- report.js
  - Builds charts (Chart.js) for monthly expenses vs income, category pie, and insights. Reads get_expenses.php and get_income.php.

- logout.js
  - Calls backend/logout.php and performs redirection/animation.

- profile.js
  - Manages user profile UI and theme saved to localStorage.

Other smaller scripts: admin-related scripts, register/forgot password UI logic, chart utilities, etc.

---

## Backend endpoints (backend/*.php)

Primary endpoints and purpose:

- db.php — DB connection helper (also starts session) and json_response helper.
- init_db.php, create_demo.php — utilities to initialize database / demo data (one-off scripts).
- login.php — Authenticate credentials, set PHP session (\$_SESSION['user_id'], role) and return user info.
- logout.php — Destroy session server-side.
- register.php — Create new user (password hashing, basic validation).
- check_auth.php — Returns current authenticated user info (reads session) or 401.

- get_expenses.php — Returns list of expenses and optional aggregates for dashboard/report.
- add_expense.php — Insert expense record (requires session).
- update_expense.php — Update an expense record (requires session & authorization checks).
- delete_expense.php — Delete an expense record.

- get_income.php — Returns incomes/savings list and aggregates.
- add_saving.php — Insert income/saving record.
- update_saving.php — Update an income record.
- delete_saving.php — Delete an income record.

- get_budgets.php — Returns monthly budget per category.
- set_budgets_bulk.php, set_budget.php — Save budgets (bulk or single).
- get_dismissed_alerts.php, dismiss_budget_alert.php — Persist and retrieve dismissed budget alerts per-user/month.

- forgot_password.php — Creates a password reset token and stores it in password_resets.
- reset_password.php — Validates reset token and updates user password; includes server-side password complexity checks.
- create_password_resets_table.php — one-off migration script to create table.

- admin_stats.php, list_users.php, promote_user.php, delete_user.php — Admin functions.

- migrate_add_role.php — one-off migration to add role column.

Notes:
- All user-protected endpoints rely on PHP session auth (session cookie). Use `fetch(..., credentials: 'same-origin')` from the frontend.
- jwt.php was neutralized and is no longer used.

---

## Files removed/neutralized

- backend/jwt.php — no-op placeholder. Previously implemented JWT helpers; intentionally neutralized because the app uses PHP sessions now.

No other files were deleted; code-lines referring to JWT and client token storage were removed from login.js, auth.js, and other JS files.

---

## How to run locally

1. Ensure XAMPP or a PHP+MySQL stack is running on the machine.
2. Place project in Apache webroot (already at D:\Xampp\htdocs\Expense_Tracker).
3. Update DB credentials in backend/db.php if needed (DB_HOST, DB_USER, DB_PASS, DB_NAME).
4. Optionally run `backend/init_db.php` or `create_demo.php` once from browser or CLI to create schema and demo data.
5. Browse to http://localhost/Expense_Tracker/frontend/html/login.html (or index.html).

---

## Tests & verification checklist (recommended)

- Login/logout flows (session cookie set/cleared).
- Add/Edit/Delete Expense flows (transactions page).
- Add/Edit/Delete Income flows (income page).
- Reports page renders charts.
- Forgot/reset password flows (request -> use reset link -> submit new password).
- Admin pages (if admin user exists).

---

If you want, next steps I can perform:
- Delete `backend/jwt.php` file entirely from the repo (currently neutralized) if you confirm deletion.
- Run a quick grep for any remaining references to "token", "Authorization", or JWT-related code and present a short report.
- Generate a route-by-route API reference with example request/response shapes (more detailed API docs).

