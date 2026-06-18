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
$id = $input['id'] ?? $_POST['id'] ?? null;

if (!$id) json_response(['success' => false, 'error' => 'Missing id']);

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

    $stmt = $pdo->prepare('DELETE FROM expenses WHERE id = ?');
    $stmt->execute([$id]);
    json_response(['success' => true, 'message' => 'Deleted']);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>