<?php
require_once __DIR__ . '/db.php';
// Promote or demote a user to/from admin role
if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    json_response(['success' => false, 'error' => 'Not authenticated']);
}
try {
    // Check caller's role
    $stmt = $pdo->prepare('SELECT role FROM users WHERE id = ?');
    $stmt->execute([$_SESSION['user_id']]);
    $caller = $stmt->fetch();
    $callerRole = $caller ? ($caller['role'] ?? 'user') : 'user';
    if ($callerRole !== 'admin') {
        http_response_code(403);
        json_response(['success' => false, 'error' => 'Forbidden: admin only']);
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        json_response(['success' => false, 'error' => 'Invalid input JSON']);
    }

    // Accept either user_id or email
    $targetId = null;
    if (!empty($input['user_id'])) $targetId = (int)$input['user_id'];
    if (empty($targetId) && !empty($input['email'])) {
        $q = $pdo->prepare('SELECT id FROM users WHERE email = ?');
        $q->execute([$input['email']]);
        $r = $q->fetch();
        if ($r) $targetId = (int)$r['id'];
    }

    if (empty($targetId)) {
        http_response_code(400);
        json_response(['success' => false, 'error' => 'target user not found (provide user_id or email)']);
    }

    $makeAdmin = true;
    if (array_key_exists('make_admin', $input)) $makeAdmin = (bool)$input['make_admin'];
    $newRole = $makeAdmin ? 'admin' : 'user';

    $up = $pdo->prepare('UPDATE users SET role = ? WHERE id = ?');
    $up->execute([$newRole, $targetId]);

    json_response(['success' => true, 'message' => 'User role updated', 'user_id' => $targetId, 'role' => $newRole]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>