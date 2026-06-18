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
    $stmt = $pdo->prepare('SELECT category, amount FROM budgets WHERE user_id = ?');
    $stmt->execute([$_SESSION['user_id']]);
    $rows = $stmt->fetchAll();

    $budgets = [];
    foreach ($rows as $r) {
        $budgets[$r['category']] = (float)$r['amount'];
    }

    json_response(['success' => true, 'budgets' => $budgets]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>