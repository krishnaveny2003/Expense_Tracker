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
$title = $input['title'] ?? $_POST['title'] ?? '';
$amount = $input['amount'] ?? $_POST['amount'] ?? '';
$category = $input['category'] ?? $_POST['category'] ?? '';
$date = $input['date'] ?? $_POST['date'] ?? null;
$notes = $input['notes'] ?? $_POST['notes'] ?? null;
$payment = $input['payment'] ?? $_POST['payment'] ?? 'Cash';

if (!$title || !$amount) {
    json_response(['success' => false, 'error' => 'Missing fields']);
}

try {
    $stmt = $pdo->prepare('INSERT INTO expenses (user_id, title, amount, category, date, notes, payment) VALUES (?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([$_SESSION['user_id'], $title, $amount, $category, $date, $notes, $payment]);
    json_response(['success' => true, 'message' => 'Expense added']);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>