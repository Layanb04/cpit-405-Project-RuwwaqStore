<?php
header('Content-Type: application/json; charset=utf-8');
session_start();

$origin = getenv('FRONTEND_ORIGIN');
if ($origin) {
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Access-Control-Allow-Credentials: true');
  header('Access-Control-Allow-Headers: Content-Type');
  header('Access-Control-Allow-Methods: GET, OPTIONS');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

if (!isset($_SESSION['user'])) {
  http_response_code(401);
  echo json_encode(['user' => null], JSON_UNESCAPED_UNICODE);
  exit;
}

echo json_encode(['user' => $_SESSION['user']], JSON_UNESCAPED_UNICODE);
