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
n    if (!$user || !password_verify($password, $user['password'])) {
        json_response(['success' => false, 'error' => 'Invalid credentials']);
    }
n    // Set session
    $_SESSION['user_id'] = (int)$user['id'];
    // store role in session for convenience
    $_SESSION['role'] = $user['role'] ?? 'user';
n    json_response(['success' => true, 'message' => 'Login successful', 'user' => ['id' => (int)$user['id'], 'username' => $user['username'], 'role' => $user['role'] ?? 'user']]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>