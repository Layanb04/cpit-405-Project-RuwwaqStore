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

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$name = trim($data['name'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if ($name === '' || $email === '' || $password === '') {
  http_response_code(400);
  echo json_encode(['error' => 'Missing name/email/password'], JSON_UNESCAPED_UNICODE);
  exit;
}

$usersFile = __DIR__ . '/../../data/users.json';
$users = [];
if (file_exists($usersFile)) {
  $users = json_decode(file_get_contents($usersFile), true) ?: [];
}

foreach ($users as $u) {
  if (strtolower($u['email']) === $email) {
    http_response_code(409);
    echo json_encode(['error' => 'Email already exists'], JSON_UNESCAPED_UNICODE);
    exit;
  }
}

$newUser = [
  'id' => 'u' . substr(bin2hex(random_bytes(8)), 0, 8),
  'name' => $name,
  'email' => $email,
  'password_hash' => password_hash($password, PASSWORD_DEFAULT)
];

$users[] = $newUser;
file_put_contents($usersFile, json_encode($users, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
