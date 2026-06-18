<?php
require_once __DIR__ . '/db.php';
// Admin-only system aggregates
if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    json_response(['success' => false, 'error' => 'Not authenticated']);
}
try {
    $stmt = $pdo->prepare('SELECT role FROM users WHERE id = ?');
    $stmt->execute([$_SESSION['user_id']]);
    $caller = $stmt->fetch();
    $callerRole = $caller ? ($caller['role'] ?? 'user') : 'user';
    if ($callerRole !== 'admin') {
        http_response_code(403);
        json_response(['success' => false, 'error' => 'Forbidden: admin only']);
    }

    // Total users
    $r = $pdo->query('SELECT COUNT(*) AS total_users FROM users');
    $totalUsers = (int)($r->fetch()['total_users'] ?? 0);

    // Total transactions = expenses + income rows
    $r = $pdo->query('SELECT COUNT(*) AS c FROM expenses');
    $totalExpensesRows = (int)($r->fetch()['c'] ?? 0);
    $r = $pdo->query('SELECT COUNT(*) AS c FROM income');
    $totalIncomeRows = (int)($r->fetch()['c'] ?? 0);
    $totalTransactions = $totalExpensesRows + $totalIncomeRows;

    // Total income recorded (sum)
    $r = $pdo->query("SELECT COALESCE(SUM(amount),0) AS total_income_amount FROM income");
    $totalIncomeAmount = (float)($r->fetch()['total_income_amount'] ?? 0.0);

    // Total expenses recorded (sum)
    $r = $pdo->query("SELECT COALESCE(SUM(amount),0) AS total_expense_amount FROM expenses");
    $totalExpenseAmount = (float)($r->fetch()['total_expense_amount'] ?? 0.0);

    // Total budgets
    $r = $pdo->query('SELECT COUNT(*) AS total_budgets FROM budgets');
    $totalBudgets = (int)($r->fetch()['total_budgets'] ?? 0);

    json_response([
        'success' => true,
        'total_users' => $totalUsers,
        'total_transactions' => $totalTransactions,
        'total_income_rows' => $totalIncomeRows,
        'total_expense_rows' => $totalExpensesRows,
        'total_income_amount' => $totalIncomeAmount,
        'total_expense_amount' => $totalExpenseAmount,
        'total_budgets' => $totalBudgets
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>