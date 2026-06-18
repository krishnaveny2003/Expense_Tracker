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
    $stmt = $pdo->prepare('SELECT id, title, amount, category, date, notes, payment, created_at FROM income WHERE user_id = ? ORDER BY date DESC, id DESC');
    $stmt->execute([$_SESSION['user_id']]);
    $income = $stmt->fetchAll();
    // compute server-side total for income (aggregate)
    $totStmt = $pdo->prepare('SELECT COALESCE(SUM(amount),0) AS total_income FROM income WHERE user_id = ?');
    $totStmt->execute([$_SESSION['user_id']]);
    $totRow = $totStmt->fetch();
    $totalIncome = isset($totRow['total_income']) ? (float)$totRow['total_income'] : 0.0;
    // Provide both 'income' and legacy 'savings' keys for backward compatibility, and total_income for aggregates
    json_response(['success' => true, 'income' => $income, 'savings' => $income, 'total_income' => $totalIncome]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>