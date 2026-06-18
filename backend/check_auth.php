<?php
require_once __DIR__ . '/db.php';

if (!empty($_SESSION['user_id'])) {
    try {
        $stmt = $pdo->prepare('SELECT id, username, email, role, created_at FROM users WHERE id = ?');
        $stmt->execute([$_SESSION['user_id']]);
        $user = $stmt->fetch();
        if ($user) {
            json_response(['success' => true, 'user' => $user]);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        json_response(['success' => false, 'error' => $e->getMessage()]);
    }
}
http_response_code(401);
json_response(['success' => false, 'error' => 'Not authenticated']);
?>