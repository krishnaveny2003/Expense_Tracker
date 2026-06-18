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
$month = trim($input['month'] ?? ''); // YYYY-MM

if ($category === '' || $month === '') {
    json_response(['success' => false, 'error' => 'Missing fields']);
}

try {
    $stmt = $pdo->prepare('INSERT INTO user_alerts (user_id, category, month_year) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE dismissed_at = CURRENT_TIMESTAMP');
    $stmt->execute([$_SESSION['user_id'], $category, $month]);
    json_response(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>