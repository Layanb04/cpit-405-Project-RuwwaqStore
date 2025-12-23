<?php
header('Content-Type: application/json; charset=utf-8');
session_start();

$origin = getenv('FRONTEND_ORIGIN');
if ($origin) {
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Access-Control-Allow-Credentials: true');
  header('Access-Control-Allow-Headers: Content-Type');
  header('Access-Control-Allow-Methods: POST, OPTIONS');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

session_destroy();
echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
