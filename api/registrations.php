<?php
header('Content-Type: application/json');

// DB connection config (set via environment variables or edit for local dev)
$host = getenv('DB_HOST') ?: 'localhost';
$user = getenv('DB_USER') ?: 'tu_usuario_mysql';
$pass = getenv('DB_PASS') ?: 'tu_password_mysql';
$dbname = getenv('DB_NAME') ?: 'uoratoria_db';

$mysqli = new mysqli($host, $user, $pass, $dbname);
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'DB connection failed', 'details' => $mysqli->connect_error]);
    exit;
}
$mysqli->set_charset('utf8mb4');

// Ensure table exists (safe to call on every request)
$create = "CREATE TABLE IF NOT EXISTS registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255) NULL,
  telefono VARCHAR(100) NULL,
  correo VARCHAR(255) NULL,
  tipo_cliente VARCHAR(100) NULL,
  deseo VARCHAR(50) NULL,
  dia VARCHAR(50) NULL,
  hora VARCHAR(50) NULL,
  mensaje TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
$mysqli->query($create);

$query = "SELECT * FROM registrations ORDER BY created_at DESC";
$result = $mysqli->query($query);
if (!$result) {
    http_response_code(500);
    echo json_encode(['error' => 'DB query failed', 'details' => $mysqli->error]);
    exit;
}

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);

$mysqli->close();
