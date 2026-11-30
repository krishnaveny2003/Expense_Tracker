<?php
// Usage: php create_admin_cli.php email password username(optional)
require_once __DIR__ . '/db.php';
if (php_sapi_name() !== 'cli') {
    echo "This script must be run from CLI.\n";
    exit(1);
}
$argvCount = count($argv);
if ($argvCount < 3) {
    echo "Usage: php create_admin_cli.php email password [username]\n";
    exit(1);
}
$email = $argv[1];
$password = $argv[2];
$username = ($argvCount >=4) ? $argv[3] : preg_replace('/@.*$/','', $email);
try {
    // ensure role column exists
    $pdo->exec("ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'user'");
} catch (Exception $e) {
    // ignore if not supported
}
try {
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $exists = $stmt->fetch();
    if ($exists) {
        echo "User with email {$email} already exists (id={$exists['id']}).\n";
        // optionally update role
        $up = $pdo->prepare('UPDATE users SET role = ? WHERE id = ?');
        $up->execute(['admin', $exists['id']]);
        echo "Existing user promoted to admin.\n";
        exit(0);
    }
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $ins = $pdo->prepare('INSERT INTO users (username,email,password,role) VALUES (?,?,?,?)');
    $ins->execute([$username, $email, $hash, 'admin']);
    $id = $pdo->lastInsertId();
    echo "Created admin user: id={$id}, email={$email}, username={$username}\n";
    exit(0);
} catch (PDOException $e) {
    echo "DB error: " . $e->getMessage() . "\n";
    exit(1);
}
?>