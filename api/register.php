<?php
header('Content-Type: application/json');

// Read JSON body
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!$data) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON']);
    exit;
}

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

$nombre = $mysqli->real_escape_string($data['nombre'] ?? null);
$telefono = $mysqli->real_escape_string($data['telefono'] ?? null);
$correo = $mysqli->real_escape_string($data['correo'] ?? null);
$tipo_cliente = $mysqli->real_escape_string($data['tipo_cliente'] ?? null);
$deseo = $mysqli->real_escape_string($data['deseo'] ?? null);
$dia = $mysqli->real_escape_string($data['dia'] ?? null);
$hora = $mysqli->real_escape_string($data['hora'] ?? null);
$mensaje = $mysqli->real_escape_string($data['mensaje'] ?? null);

// Attempt to find an existing record for this email (so we don't create duplicates)
$existingId = null;
if ($correo) {
    $checkStmt = $mysqli->prepare("SELECT id FROM registrations WHERE correo = ? LIMIT 1");
    if ($checkStmt) {
        $checkStmt->bind_param('s', $correo);
        $checkStmt->execute();
        $checkStmt->bind_result($existingId);
        $checkStmt->fetch();
        $checkStmt->close();
    }
}

if ($existingId) {
    $stmt = $mysqli->prepare("UPDATE registrations SET nombre = ?, telefono = ?, tipo_cliente = ?, deseo = ?, dia = ?, hora = ?, mensaje = ? WHERE id = ?");
    if (!$stmt) {
        http_response_code(500);
        echo json_encode(['error' => 'DB prepare failed', 'details' => $mysqli->error]);
        exit;
    }
    $stmt->bind_param('sssssssi', $nombre, $telefono, $tipo_cliente, $deseo, $dia, $hora, $mensaje, $existingId);
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'id' => $existingId]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'DB update failed', 'details' => $stmt->error]);
    }
    $stmt->close();
} else {
    $stmt = $mysqli->prepare("INSERT INTO registrations (nombre, telefono, correo, tipo_cliente, deseo, dia, hora, mensaje) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    if (!$stmt) {
        http_response_code(500);
        echo json_encode(['error' => 'DB prepare failed', 'details' => $mysqli->error]);
        exit;
    }
    $stmt->bind_param('ssssssss', $nombre, $telefono, $correo, $tipo_cliente, $deseo, $dia, $hora, $mensaje);
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'id' => $stmt->insert_id]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'DB insert failed', 'details' => $stmt->error]);
    }
    $stmt->close();
}

$mysqli->close();
