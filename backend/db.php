<?php
session_start();
// db.php - connects to MySQL and ensures database exists
$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = 'Studyheist10@';
$DB_NAME = 'expense_tracker';

try {
    $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
    try {
        $pdo = new PDO("mysql:host=$DB_HOST;charset=utf8mb4", $DB_USER, $DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        $pdo->exec("CREATE DATABASE IF NOT EXISTS `$DB_NAME` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        $pdo->exec("USE `$DB_NAME`");
    } catch (PDOException $e2) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => $e2->getMessage()]);
        exit;
    }
}

function json_response($data){
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data);
    exit;
}
?>