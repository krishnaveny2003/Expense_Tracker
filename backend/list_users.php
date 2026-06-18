<?php
require_once __DIR__ . '/db.php';
// Return list of users (admin only)
if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    json_response(['success' => false, 'error' => 'Not authenticated']);
}
try {
    $stmt = $pdo->prepare('SELECT role FROM users WHERE id = ?');
    $stmt->execute([$_SESSION['user_id']]);
    $caller = $stmt->fetch();
    $callerRole = $caller ? ($caller['role'] ?? 'user') : 'user';
    if ($callerRole !== 'admin') {
        http_response_code(403);
        json_response(['success' => false, 'error' => 'Forbidden: admin only']);
    }

    $q = $pdo->prepare('SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC');
    $q->execute();
    $users = $q->fetchAll();
    json_response(['success' => true, 'users' => $users]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>