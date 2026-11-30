# Smart Expense Tracker

Smart Expense Tracker is a personal finance web application for recording income and expenses, managing category budgets, reviewing financial reports, and tracking net balance.

## Features

- Create and manage user accounts with PHP session authentication
- Add, edit, and delete expenses
- Record, edit, and delete income
- Set monthly budgets for expense categories
- View budget usage and dismissed budget alerts
- Use the dashboard for totals, recent transactions, and financial summaries
- Generate report charts for monthly income, expenses, and categories
- Reset forgotten passwords
- Manage users and view system statistics through the admin interface

## Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** PHP
- **Database:** MySQL
- **Charts:** Chart.js
- **Icons:** Font Awesome

## Project Structure

```text
Expense_Tracker/
|-- backend/                    PHP API endpoints and database setup
|-- frontend/
|   |-- css/                    Page styles
|   |-- html/                   Application pages
|   |-- images/                 Logos and static images
|   `-- js/                     Browser and API logic
|-- index.php                   Redirects to the landing page
|-- PROJECT_OVERVIEW.md         Detailed implementation overview
`-- README.md
```

## Prerequisites

- XAMPP, WAMP, or another Apache/PHP/MySQL environment
- PHP 7.4 or newer
- MySQL or MariaDB
- MySQL PDO extension enabled in PHP

## Local Setup

1. Start Apache and MySQL.
2. Copy or move the project into the Apache document root:
   - XAMPP: `C:\xampp\htdocs\Expense_Tracker`
   - The project URL must contain `/Expense_Tracker`, because the frontend fetch URLs use that path.
3. Open `backend/db.php` and update the database values if your MySQL configuration differs:

```php
$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'expense_tracker';
```

4. Initialize the database schema by opening:

```text
http://localhost/Expense_Tracker/backend/init_db.php
```

The database is also created automatically when `db.php` is reached successfully, but the initialization script creates all required tables.

5. Open the application:

```text
http://localhost/Expense_Tracker/
```

## Demo Account

Create the demo user by visiting:

```text
http://localhost/Expense_Tracker/backend/create_demo.php
```

Use these credentials to sign in:

```text
Email: test@demo.com
Password: Password123
```

The demo script does not overwrite an existing demo account.

## Create an Admin User

Run the following command from the project directory:

```powershell
php backend\create_admin_cli.php admin@example.com "YourPassword123" "Admin User"
```

If the email already exists, the script promotes that account to the `admin` role.

## Main Pages

| Page | Purpose |
|---|---|
| `frontend/html/index.html` | Landing page |
| `frontend/html/register.html` | Account registration |
| `frontend/html/login.html` | User login |
| `frontend/html/dashboard.html` | Financial overview |
| `frontend/html/transactions.html` | Expense management |
| `frontend/html/income.html` | Income management |
| `frontend/html/report.html` | Charts and reports |
| `frontend/html/forgot-password.html` | Request a password reset |
| `frontend/html/reset-password.html` | Set a new password |
| `frontend/html/admin-dashboard.html` | Admin statistics |
| `frontend/html/admin-users.html` | Admin user management |

## Database Tables

The initialization script creates:

- `users`
- `expenses`
- `income`
- `budgets`
- `user_alerts`
- `password_resets`

Authentication uses server-side PHP sessions and cookies. Frontend API requests include `credentials: 'same-origin'` rather than storing authentication tokens in browser storage.

## Password Reset Configuration

Forgot-password requests create reset tokens in the `password_resets` table. For local development, the reset link is returned by the backend response. In production, connect the password reset workflow to a mail provider and ensure reset links are delivered by email instead of exposing them in a browser response.

## Recommended Verification

- Register and log in as a new user
- Log out and confirm protected pages require authentication
- Add, edit, and delete expenses
- Add, edit, and delete income
- Set category budgets and check dashboard alerts
- Open reports and confirm Chart.js visualizations render
- Request and complete a password reset
- Create or promote an admin account and test admin pages
