<?php
require_once 'cors.php';
require_once 'base.php';
require_once 'config.php';

// Configurar el manejo de errores
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/error.log');

// Asegurar que siempre se devuelva JSON
header('Content-Type: application/json');

// Función para registrar logs
function logDebug($message, $data = null) {
    $logMessage = date('Y-m-d H:i:s') . " - " . $message;
    if ($data !== null) {
        $logMessage .= " - " . json_encode($data);
    }
    error_log($logMessage);
}

// Función para limpiar el nombre del archivo
function cleanFileName($filename) {
    // Eliminar caracteres no permitidos
    $filename = preg_replace('/[^a-zA-Z0-9._-]/', '', $filename);
    // Limitar la longitud
    $filename = substr($filename, 0, 100);
    return $filename;
}

// Función para manejar la carga de imágenes
function handleImageUpload($file) {
    if (!isset($file['error'])) {
        throw new Exception('Error en la subida del archivo', 400);
    }

    // Manejar diferentes tipos de errores de subida
    switch ($file['error']) {
        case UPLOAD_ERR_OK:
            break;
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE:
            throw new Exception('El archivo excede el tamaño máximo permitido', 400);
        case UPLOAD_ERR_PARTIAL:
            throw new Exception('El archivo fue subido parcialmente', 400);
        case UPLOAD_ERR_NO_FILE:
            throw new Exception('No se recibió ningún archivo', 400);
        case UPLOAD_ERR_NO_TMP_DIR:
            throw new Exception('No se encontró el directorio temporal', 500);
        case UPLOAD_ERR_CANT_WRITE:
            throw new Exception('No se pudo escribir el archivo en el servidor', 500);
        case UPLOAD_ERR_EXTENSION:
            throw new Exception('La subida fue detenida por una extensión PHP', 500);
        default:
            throw new Exception('Error desconocido en la subida del archivo', 500);
    }

    // Validar tipo de archivo
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!in_array($file['type'], $allowedTypes)) {
        throw new Exception('Tipo de archivo no permitido. Solo se aceptan JPG, PNG y GIF.', 400);
    }

    // Validar tamaño máximo
    $maxSize = 1 * 1024 * 1024; // 1MB
    if ($file['size'] > $maxSize) {
        throw new Exception('El archivo es demasiado grande. Máximo 1MB.', 400);
    }

    // Ruta para XAMPP
    $uploadDir = $_SERVER['DOCUMENT_ROOT'] . '/ladivme/uploads/';
    
    // Verificar si el directorio existe y es escribible
    if (!file_exists($uploadDir)) {
        if (!mkdir($uploadDir, 0755, true)) {
            throw new Exception('No se pudo crear el directorio de uploads', 500);
        }
    } elseif (!is_writable($uploadDir)) {
        throw new Exception('El directorio de uploads no tiene permisos de escritura', 500);
    }

    // Limpiar y generar nombre de archivo
    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $filename = cleanFileName(uniqid() . '.' . $extension);
    $filepath = $uploadDir . $filename;

    // Verificar si el archivo ya existe
    if (file_exists($filepath)) {
        throw new Exception('El archivo ya existe en el servidor', 409);
    }

    // Mover el archivo
    if (!move_uploaded_file($file['tmp_name'], $filepath)) {
        throw new Exception('Error al guardar la imagen en el servidor', 500);
    }

    // Verificar que el archivo se haya movido correctamente
    if (!file_exists($filepath)) {
        throw new Exception('Error al verificar la imagen subida', 500);
    }

    // Devolver la ruta relativa desde la raíz del sitio
    $relativePath = 'uploads/' . $filename;
    logDebug("Imagen subida exitosamente", [
        'ruta' => $relativePath,
        'tamaño' => $file['size'],
        'tipo' => $file['type']
    ]);

    return $relativePath;
}

try {
    logDebug("Iniciando procesamiento de la solicitud");
    logDebug("Método de solicitud", $_SERVER['REQUEST_METHOD']);
    logDebug("Datos FILES recibidos", $_FILES);

    // Verificar que el método sea POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido', 405);
    }

    // Verificar que se haya enviado una imagen
    if (!isset($_FILES['imagen'])) {
        throw new Exception('No se recibió ningún archivo', 400);
    }

    // Procesar la imagen
    $imagenUrl = handleImageUpload($_FILES['imagen']);
    if (!$imagenUrl) {
        throw new Exception('Error al procesar la imagen', 500);
    }

    echo json_encode([
        'success' => true,
        'url' => $imagenUrl
    ]);

} catch (Exception $e) {
    logDebug("Error en el procesamiento", [
        'message' => $e->getMessage(),
        'code' => $e->getCode(),
        'trace' => $e->getTraceAsString()
    ]);
    http_response_code($e->getCode() ?: 500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?> 