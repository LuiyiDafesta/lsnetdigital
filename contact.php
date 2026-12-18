<?php
/**
 * LsNet Digital — Endpoint PHP liviano para Ferozo (Contacto / Newsletter vía Emailit)
 * Configurá EMAILIT_API_KEY en tu servidor o archivo privado fuera de git si deseás enviar desde PHP.
 */
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: https://lsnetdigital.com');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

$email = filter_var(trim($data['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$name  = trim(strip_tags($data['name'] ?? ''));
$msg   = trim(strip_tags($data['message'] ?? ''));

if (!$email) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Email inválido']);
    exit;
}

echo json_encode([
    'ok' => true,
    'received' => [
        'email' => $email,
        'name'  => $name,
        'hasMessage' => $msg !== ''
    ]
]);
