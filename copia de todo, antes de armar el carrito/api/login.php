<?php
require_once 'cors.php';
require_once 'config.php';

// Configurar el manejo de errores
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/error.log');

// Configurar la sesión
ini_set('session.cookie_secure', 1);
ini_set('session.cookie_httponly', 1);
ini_set('session.cookie_samesite', 'Lax');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'domain' => 'appleecommercemdq.com',
    'secure' => true,
    'httponly' => true,
    'samesite' => 'Lax'
]);

// Iniciar sesión
session_start();

// Asegurar que siempre se devuelva JSON
header('Content-Type: application/json');

// Función para registrar logs
function logError($message, $data = null) {
    $logMessage = date('Y-m-d H:i:s') . " - " . $message;
    if ($data !== null) {
        $logMessage .= " - " . json_encode($data);
    }
    error_log($logMessage);
}

// Verificar método HTTP
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

try {
    // Obtener y decodificar los datos JSON
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Error al decodificar JSON: ' . json_last_error_msg(), 400);
    }

    // Validar datos de entrada
    if (empty($data['nombre']) || empty($data['password'])) {
        throw new Exception('Nombre y contraseña son requeridos', 400);
    }

    // Limpiar y validar datos
    $username = trim($data['nombre']);
    $password = $data['password'];

    // Validar longitud
    if (strlen($username) > 50) {
        throw new Exception('El nombre de usuario no puede exceder los 50 caracteres', 400);
    }

    // Preparar la consulta
    $stmt = $conn->prepare('SELECT id, nombre, email, password, rol FROM usuarios WHERE nombre = ?');
    if (!$stmt) {
        throw new Exception('Error al preparar la consulta: ' . $conn->error);
    }

    // Vincular parámetros y ejecutar
    $stmt->bind_param('s', $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        logError('Usuario no encontrado', ['username' => $username]);
        throw new Exception('Usuario o contraseña incorrectos', 401);
    }

    $user = $result->fetch_assoc();

    // Verificar la contraseña (soporte para texto plano y hash)
    $password_correct = false;
    
    // Primero intentar verificar como hash
    if (password_verify($password, $user['password'])) {
        $password_correct = true;
    } 
    // Si falla, verificar como texto plano
    else if ($password === $user['password']) {
        $password_correct = true;
        // Si la contraseña es correcta pero está en texto plano, actualizar a hash
        $new_hash = password_hash($password, PASSWORD_DEFAULT);
        $update_stmt = $conn->prepare('UPDATE usuarios SET password = ? WHERE id = ?');
        $update_stmt->bind_param('si', $new_hash, $user['id']);
        $update_stmt->execute();
    }

    if (!$password_correct) {
        logError('Contraseña incorrecta', [
            'username' => $username,
            'password_provided' => $password,
            'stored_hash' => $user['password']
        ]);
        throw new Exception('Usuario o contraseña incorrectos', 401);
    }

    // Login exitoso
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['nombre'];
    $_SESSION['role'] = $user['rol'];

    // Devolver respuesta exitosa
    echo json_encode([
        'success' => true,
        'user' => [
            'id' => $user['id'],
            'nombre' => $user['nombre'],
            'email' => $user['email'],
            'rol' => $user['rol']
        ]
    ]);

} catch (Exception $e) {
    logError('Error en login', [
        'error' => $e->getMessage(),
        'username' => $username ?? null,
        'trace' => $e->getTraceAsString()
    ]);
    
    http_response_code($e->getCode() ?: 500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?> 