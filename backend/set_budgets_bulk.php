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
$items = $input['budgets'] ?? null;

if (!is_array($items)) {
    json_response(['success' => false, 'error' => 'Invalid payload']);
}

try {
    $pdo->beginTransaction();
    $stmt = $pdo->prepare('INSERT INTO budgets (user_id, category, amount) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount), updated_at = CURRENT_TIMESTAMP');
    foreach ($items as $it) {
        $category = trim($it['category'] ?? '');
        if ($category === '') continue; // skip empty
        $amount = isset($it['amount']) ? (float)$it['amount'] : 0.0;
        if ($amount < 0) $amount = 0.0;
        $stmt->execute([$_SESSION['user_id'], $category, $amount]);
    }
    $pdo->commit();
    json_response(['success' => true, 'message' => 'Budgets saved']);
} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>