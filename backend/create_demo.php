<?php
require_once __DIR__ . '/db.php';

$email = 'test@demo.com';
$password = 'Password123';
$username = 'Demo User';

try {
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $row = $stmt->fetch();
    if ($row) {
        json_response(['success' => true, 'message' => 'Demo account already exists', 'email' => $email, 'password' => $password]);
    }
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)');
    $stmt->execute([$username, $email, $hash]);
    json_response(['success' => true, 'message' => 'Demo account created', 'email' => $email, 'password' => $password]);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>