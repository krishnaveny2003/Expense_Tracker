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
$id = $input['id'] ?? null;
$title = $input['title'] ?? null;
$amount = $input['amount'] ?? null;
$category = $input['category'] ?? null;
$date = $input['date'] ?? null;
$notes = $input['notes'] ?? null;
$payment = $input['payment'] ?? null;

if (!$id || !$title || !$amount) {
    json_response(['success' => false, 'error' => 'Missing required fields']);
}

try {
    // Verify ownership
    $stmt = $pdo->prepare('SELECT user_id FROM expenses WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) json_response(['success' => false, 'error' => 'Not found']);
    if ($row['user_id'] != $_SESSION['user_id']) {
        http_response_code(403);
        json_response(['success' => false, 'error' => 'Forbidden']);
    }

    $stmt = $pdo->prepare('UPDATE expenses SET title = ?, amount = ?, category = ?, date = ?, notes = ?, payment = ? WHERE id = ?');
    $stmt->execute([$title, $amount, $category, $date, $notes, $payment, $id]);

    json_response(['success' => true, 'message' => 'Expense updated']);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>