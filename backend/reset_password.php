<?php
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    json_response(['success' => false, 'error' => 'Method not allowed']);
}

$input = json_decode(file_get_contents('php://input'), true);
$token = $input['token'] ?? null;
$new_password = $input['password'] ?? null;

if (!$token || !$new_password) json_response(['success' => false, 'error' => 'Missing token or password']);

try {
    $stmt = $pdo->prepare('SELECT id, user_id, expires_at FROM password_resets WHERE token = ?');
    $stmt->execute([$token]);
    $row = $stmt->fetch();
    if (!$row) json_response(['success' => false, 'error' => 'Invalid or expired token']);

    $expires_at = strtotime($row['expires_at']);
    if ($expires_at < time()) {
        $stmt = $pdo->prepare('DELETE FROM password_resets WHERE id = ?');
        $stmt->execute([$row['id']]);
        json_response(['success' => false, 'error' => 'Token expired']);
    }

    $user_id = (int)$row['user_id'];
    // server-side password strength validation
    function pw_checks($p){
        $checks = [];
        $checks['length'] = (mb_strlen($p) >= 8);
        $checks['upper'] = preg_match('/[A-Z]/', $p) === 1;
        $checks['lower'] = preg_match('/[a-z]/', $p) === 1;
        $checks['digit'] = preg_match('/[0-9]/', $p) === 1;
        // require at least one special character (non-word, non-space)
        $checks['special'] = preg_match('/[^\\w\\s]/', $p) === 1;
        $checks['nospace'] = !preg_match('/\\s/', $p);
        return $checks;
    }
    $checks = pw_checks($new_password);
    if (!($checks['length'] && $checks['upper'] && $checks['lower'] && $checks['digit'] && $checks['special'] && $checks['nospace'])) {
        http_response_code(400);
        json_response(['success'=>false,'error'=>'Password does not meet complexity requirements']);
    }

    $hash = password_hash($new_password, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare('UPDATE users SET password = ? WHERE id = ?');
    $stmt->execute([$hash, $user_id]);

    // delete token after use
    $stmt = $pdo->prepare('DELETE FROM password_resets WHERE id = ?');
    $stmt->execute([$row['id']]);

    json_response(['success' => true, 'message' => 'Password reset successful']);

} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>