<?php
require_once 'cors.php';
require_once 'base.php';

// Configuración de la base de datos
$host = 'localhost'; // En algunos hostings puede ser diferente, por ejemplo: 'sql.appleecommercemdq.com'
$dbname = 'u239851822_appleecommerce';
$username = 'u239851822_lucardy6';
$password = 'vUaZpU#3';

// Configuración de la aplicación
$config = [
    'whatsapp' => '5491124685515', // Número de WhatsApp por defecto
    'base_url' => 'https://appleecommercemdq.com' // URL base de la aplicación
];

try {
    // Intentar conexión con el host por defecto
    $conn = new mysqli($host, $username, $password, $dbname);
    
    if ($conn->connect_error) {
        // Si falla, intentar con el host alternativo
        $host = 'sql.appleecommercemdq.com';
    $conn = new mysqli($host, $username, $password, $dbname);
    
    if ($conn->connect_error) {
        throw new Exception("Error de conexión: " . $conn->connect_error);
        }
    }
    
    // Establecer el conjunto de caracteres
    $conn->set_charset("utf8mb4");
    
} catch (Exception $e) {
    header('Content-Type: application/json');
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
    exit;
}

// Solo manejar peticiones específicas de configuración
if (basename($_SERVER['PHP_SELF']) === 'config.php') {
    // Si es una petición GET, devolver la configuración
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        echo json_encode($config);
        exit;
    }

    // Si es una petición PUT, actualizar la configuración
    if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        try {
            $data = getRequestData();
            
            if (isset($data['whatsapp'])) {
                $config['whatsapp'] = $data['whatsapp'];
                echo json_encode(['success' => true, 'message' => 'Configuración actualizada']);
            } else {
                throw new Exception('El número de WhatsApp es requerido', 400);
            }
        } catch (Exception $e) {
            handleError($e);
        }
        exit;
    }

    // Si es cualquier otro método, devolver error
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}
?> 