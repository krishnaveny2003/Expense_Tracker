<?php
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    json_response(['success' => false, 'error' => 'Method not allowed']);
}

$input = json_decode(file_get_contents('php://input'), true);
$email = $input['email'] ?? $_POST['email'] ?? '';

if (!$email) json_response(['success' => false, 'error' => 'Missing email']);

try {
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    if (!$user) {
        // For privacy, respond success even if user doesn't exist
        json_response(['success' => true, 'message' => 'If an account exists, a reset link was generated']);
    }

    $user_id = (int)$user['id'];
    $token = bin2hex(random_bytes(16));
    $expires_at = date('Y-m-d H:i:s', time() + 3600); // 1 hour

    // Remove any existing tokens for user
    $stmt = $pdo->prepare('DELETE FROM password_resets WHERE user_id = ?');
    $stmt->execute([$user_id]);

    $stmt = $pdo->prepare('INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)');
    $stmt->execute([$user_id, $token, $expires_at]);

    // Build reset link (developer: open this in browser to reset)
    $reset_link = '/Expense_Tracker/frontend/html/reset-password.html?token=' . $token;

    // NOTE: In production, send $reset_link via email. For local dev, return it in the response.
    json_response(['success' => true, 'message' => 'Reset link generated', 'reset_link' => $reset_link]);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>