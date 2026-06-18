<?php
require_once __DIR__ . '/db.php';

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    json_response(['success' => false, 'error' => 'Not authenticated']);
}

$month = $_GET['month'] ?? null; // expected YYYY-MM
if (!$month) {
    http_response_code(400);
    json_response(['success' => false, 'error' => 'Missing month parameter']);
}

try {
    $stmt = $pdo->prepare('SELECT category FROM user_alerts WHERE user_id = ? AND month_year = ?');
    $stmt->execute([$_SESSION['user_id'], $month]);
    $rows = $stmt->fetchAll();
    $cats = [];
    foreach ($rows as $r) $cats[] = $r['category'];
    json_response(['success' => true, 'dismissed' => $cats]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>