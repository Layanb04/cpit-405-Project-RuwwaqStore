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

$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if ($email === '' || $password === '') {
  http_response_code(400);
  echo json_encode(['error' => 'Missing email or password'], JSON_UNESCAPED_UNICODE);
  exit;
}

$usersFile = __DIR__ . '/../../data/users.json';
if (!file_exists($usersFile)) {
  http_response_code(401);
  echo json_encode(['error' => 'Invalid credentials'], JSON_UNESCAPED_UNICODE);
  exit;
}

$users = json_decode(file_get_contents($usersFile), true) ?: [];
$user = null;
foreach ($users as $u) {
  if (strtolower($u['email']) === $email) { $user = $u; break; }
}

if (!$user || !password_verify($password, $user['password_hash'])) {
  http_response_code(401);
  echo json_encode(['error' => 'Invalid credentials'], JSON_UNESCAPED_UNICODE);
  exit;
}

$_SESSION['user'] = [
  'id' => $user['id'],
  'name' => $user['name'],
  'email' => $user['email']
];

echo json_encode(['ok' => true, 'user' => $_SESSION['user']], JSON_UNESCAPED_UNICODE);
