<?php
// Debug endpoint - returns user row for given email. Restricted to localhost requests.
require_once __DIR__ . '/db.php';
$allowed = ['127.0.0.1', '::1', 'localhost'];
$remote = $_SERVER['REMOTE_ADDR'] ?? '';
if (!in_array($remote, $allowed)) {
    http_response_code(403);
    header('Content-Type: application/json');
    echo json_encode(['success'=>false,'error'=>'Forbidden']);
    exit;
}
$email = $_GET['email'] ?? '';
if (!$email) { header('Content-Type: application/json'); echo json_encode(['success'=>false,'error'=>'email required']); exit; }
try{
    $stmt = $pdo->prepare('SELECT id, username, email, role, created_at FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $u = $stmt->fetch();
    header('Content-Type: application/json');
    if ($u) echo json_encode(['success'=>true,'user'=>$u]);
    else echo json_encode(['success'=>false,'error'=>'not found']);
} catch (PDOException $e){ http_response_code(500); echo json_encode(['success'=>false,'error'=>$e->getMessage()]); }
?>