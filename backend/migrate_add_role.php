<?php
require_once __DIR__ . '/db.php';
// Add a role column to users table if it doesn't exist
try {
    $check = $pdo->prepare("SELECT COUNT(*) AS c FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'role'");
    $check->execute();
    $row = $check->fetch();
    if ($row && $row['c'] > 0) {
        json_response(['success' => true, 'message' => 'role column already exists']);
    }

    $pdo->exec("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'user'");
    json_response(['success' => true, 'message' => 'role column added']);
} catch (PDOException $e) {
    http_response_code(500);
    json_response(['success' => false, 'error' => $e->getMessage()]);
}
?>