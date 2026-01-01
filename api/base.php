<?php
// Habilitar errores temporalmente para depuración
error_reporting(E_ALL);
ini_set('display_errors', 0); // Desactivar la visualización de errores en pantalla
ini_set('log_errors', 1);
ini_set('error_log', 'C:/xampp/htdocs/appleecommercemdq/api/error.log');

// Configurar headers CORS
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
$allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000',
    'http://localhost',
    'https://appleecommercemdq.com',
    'https://www.appleecommercemdq.com'
];

if (in_array($origin, $allowedOrigins)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header("Access-Control-Allow-Origin: https://appleecommercemdq.com");
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Max-Age: 86400');

// Si es una petición OPTIONS, responder inmediatamente
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Configurar headers para JSON
header('Content-Type: application/json; charset=utf-8');

// Función para manejar errores y devolver JSON
function handleError($message, $code = 500) {
    error_log("Error: " . $message);
    http_response_code($code);
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
    exit();
}

// Función para validar y sanitizar datos
function sanitizeInput($data) {
    if (is_array($data)) {
        return array_map('sanitizeInput', $data);
    }
    return htmlspecialchars(strip_tags(trim($data)), ENT_QUOTES, 'UTF-8');
}

// Función para asegurar que la respuesta sea JSON
function sendJsonResponse($data) {
    $json = json_encode($data, JSON_UNESCAPED_UNICODE);
    if ($json === false) {
        handleError('Error al codificar JSON: ' . json_last_error_msg());
    }
    echo $json;
    exit();
}

// Función para manejar la subida de archivos
function handleFileUpload($file, $allowedTypes = ['jpg', 'jpeg', 'png', 'gif'], $maxSize = 1048576) {
    if (!isset($file) || $file['error'] !== UPLOAD_ERR_OK) {
        return null;
    }

    // Verificar tamaño
    if ($file['size'] > $maxSize) {
        handleError('El archivo es demasiado grande. Tamaño máximo: 1MB', 400);
    }

    // Verificar tipo de archivo
    $fileExtension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($fileExtension, $allowedTypes)) {
        handleError('Tipo de archivo no permitido. Tipos permitidos: ' . implode(', ', $allowedTypes), 400);
    }

    // Crear directorio si no existe
    $uploadDir = __DIR__ . '/../uploads/';
    if (!file_exists($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    // Generar nombre único
    $fileName = uniqid() . '.' . $fileExtension;
    $targetPath = $uploadDir . $fileName;

    // Mover archivo
    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        return 'https://www.appleecommercemdq.com/uploads/' . $fileName;
    } else {
        handleError('Error al subir el archivo', 500);
    }
}

// Función para obtener datos del request
function getRequestData() {
    $method = $_SERVER['REQUEST_METHOD'];
    $data = [];

    if ($method === 'GET') {
        $data = $_GET;
    } else {
        // Para POST, PUT y DELETE, intentar obtener datos de diferentes fuentes
        if (!empty($_POST)) {
            $data = $_POST;
        } else {
            $jsonData = file_get_contents('php://input');
            if (!empty($jsonData)) {
                $data = json_decode($jsonData, true);
                if (json_last_error() !== JSON_ERROR_NONE) {
                    handleError('Error al decodificar JSON: ' . json_last_error_msg(), 400);
                }
            }
        }
    }

    return $data;
}

// Función para validar campos requeridos
function validateRequiredFields($data, $requiredFields) {
    foreach ($requiredFields as $field) {
        if (!isset($data[$field]) || $data[$field] === '') {
            handleError("El campo $field es requerido", 400);
        }
    }
}

// Función para limpiar y validar datos
function cleanData($data, $fields) {
    $cleaned = [];
    foreach ($fields as $field => $type) {
        if (isset($data[$field])) {
            switch ($type) {
                case 'string':
                    $cleaned[$field] = sanitizeInput($data[$field]);
                    break;
                case 'int':
                    $cleaned[$field] = intval($data[$field]);
                    break;
                case 'float':
                    $cleaned[$field] = floatval($data[$field]);
                    break;
                case 'bool':
                    $cleaned[$field] = boolval($data[$field]);
                    break;
                default:
                    $cleaned[$field] = $data[$field];
            }
        }
    }
    return $cleaned;
}

// Función para obtener el dominio base
function getBaseUrl() {
    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://';
    $host = $_SERVER['HTTP_HOST'];
    return $protocol . $host;
}

// Función para obtener la URL completa de un archivo subido
function getUploadUrl($fileName) {
    if (empty($fileName)) {
        return '';
    }
    return 'https://www.appleecommercemdq.com/uploads/' . $fileName;
}
?> 