<?php
require_once __DIR__ . '/db.php';
// prevent caching so clients always get fresh data
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    json_response(['success' => false, 'error' => 'Not authenticated']);
}

try {
    $stmt = $pdo->prepare('SELECT id, title, amount, category, date, notes, payment, created_at FROM expenses WHERE user_id = ? ORDER BY date DESC, id DESC');
    $stmt->execute([$_SESSION['user_id']]);
    $expenses = $stmt->fetchAll();
    // compute server-side total for expenses (aggregate)
    $totStmt = $pdo->prepare('SELECT COALESCE(SUM(amount),0) AS total_expense FROM expenses WHERE user_id = ?');
    $totStmt->execute([$_SESSION['user_id']]);
    $totRow = $totStmt->fetch();
    $totalExpense = isset($totRow['total_expense']) ? (float)$totRow['total_expense'] : 0.0;
    json_response(['success' => true, 'expenses' => $expenses, 'total_expense' => $totalExpense]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>