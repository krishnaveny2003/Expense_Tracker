<?php
require_once __DIR__ . '/db.php';
// Delete a user account (admin only). Prevent deleting yourself and ensure at least one admin remains.
if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    json_response(['success' => false, 'error' => 'Not authenticated']);
}
try {
    // Verify caller role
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

    if ($targetId === (int)$_SESSION['user_id']) {
        http_response_code(400);
        json_response(['success' => false, 'error' => 'Cannot delete your own account']);
    }

    // If target is admin, ensure at least one other admin remains
    $q = $pdo->prepare('SELECT role FROM users WHERE id = ?');
    $q->execute([$targetId]);
    $t = $q->fetch();
    $targetRole = $t ? ($t['role'] ?? 'user') : 'user';

    if ($targetRole === 'admin') {
        $c = $pdo->prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND id != ?");
        $c->execute([$_SESSION['user_id']]);
        $row = $c->fetch();
        $otherAdmins = $row ? (int)$row['c'] : 0;
        if ($otherAdmins <= 0) {
            http_response_code(400);
            json_response(['success' => false, 'error' => 'Cannot delete the last admin user']);
        }
    }

    // Delete user
    $del = $pdo->prepare('DELETE FROM users WHERE id = ?');
    $del->execute([$targetId]);

    json_response(['success' => true, 'message' => 'User deleted', 'user_id' => $targetId]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>