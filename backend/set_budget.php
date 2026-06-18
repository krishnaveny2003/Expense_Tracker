<?php
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    json_response(['success' => false, 'error' => 'Method not allowed']);
}

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    json_response(['success' => false, 'error' => 'Not authenticated']);
}

$input = json_decode(file_get_contents('php://input'), true);
$category = trim($input['category'] ?? '');
$amount = $input['amount'] ?? null;

if ($category === '' || $amount === null || $amount === '') {
    json_response(['success' => false, 'error' => 'Missing fields']);
}

$amount = (float)$amount;
if ($amount < 0) {
    json_response(['success' => false, 'error' => 'Invalid amount']);
}

try {
    // Upsert budget for user+category
    $stmt = $pdo->prepare('INSERT INTO budgets (user_id, category, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount), updated_at = CURRENT_TIMESTAMP');
    $stmt->execute([$_SESSION['user_id'], $category, $amount]);
    json_response(['success' => true, 'message' => 'Budget saved']);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>