<?php
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    json_response(['success' => false, 'error' => 'Method not allowed']);
}

$input = json_decode(file_get_contents('php://input'), true);
$email = $input['email'] ?? $_POST['email'] ?? '';
$password = $input['password'] ?? $_POST['password'] ?? '';

if (!$email || !$password) {
    json_response(['success' => false, 'error' => 'Missing fields']);
}

try {
    $stmt = $pdo->prepare('SELECT id, username, password, role FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        json_response(['success' => false, 'error' => 'Invalid credentials']);
    }

    // Set session
    $_SESSION['user_id'] = (int)$user['id'];
    $_SESSION['role'] = $user['role'] ?? 'user';

    // Remember me: extend session cookie lifetime if requested (30 days)
    $remember = isset($input['remember']) ? (bool)$input['remember'] : false;
    if ($remember) {
        $lifetime = 30 * 24 * 60 * 60; // 30 days
        // set secure and httponly flags where possible
        setcookie(session_name(), session_id(), time() + $lifetime, '/', '', isset($_SERVER['HTTPS']), true);
    }

    json_response(['success' => true, 'message' => 'Login successful', 'user' => ['id' => (int)$user['id'], 'username' => $user['username'], 'role' => $user['role'] ?? 'user']]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>