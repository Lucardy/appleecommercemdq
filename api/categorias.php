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
function logError($message, $data = null) {
    $logMessage = date('Y-m-d H:i:s') . " - " . $message;
    if ($data !== null) {
        $logMessage .= " - " . json_encode($data);
    }
    error_log($logMessage);
}

// Función para validar la existencia de una categoría
function validateCategoria($conn, $id) {
    $query = "SELECT id FROM categorias WHERE id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    return $result->num_rows > 0;
}

try {
    $method = $_SERVER['REQUEST_METHOD'];
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;

    switch ($method) {
        case 'GET':
            try {
                $query = "SELECT id, nombre, descripcion FROM categorias ORDER BY nombre";
                
                logError('Ejecutando consulta: ' . $query);
                
                $result = $conn->query($query);
                
                if (!$result) {
                    logError('Error en la consulta SQL', ['error' => $conn->error]);
                    throw new Exception('Error al obtener las categorías: ' . $conn->error, 500);
                }
                
                $categorias = [];
                while ($row = $result->fetch_assoc()) {
                    // Asegurarse de que los valores numéricos sean del tipo correcto
                    $row['id'] = intval($row['id']);
                    $categorias[] = $row;
                }
                
                logError('Categorías obtenidas exitosamente', ['count' => count($categorias)]);
                
                echo json_encode([
                    'success' => true,
                    'data' => $categorias
                ], JSON_UNESCAPED_UNICODE);
            } catch (Exception $e) {
                logError('Error en GET /categorias', ['error' => $e->getMessage()]);
                http_response_code($e->getCode() ?: 500);
                echo json_encode([
                    'success' => false,
                    'error' => $e->getMessage()
                ]);
            }
            break;

        case 'POST':
            try {
                // Obtener el contenido del body
                $json = file_get_contents('php://input');
                $data = json_decode($json, true);
                
                if (json_last_error() !== JSON_ERROR_NONE) {
                    throw new Exception('JSON inválido: ' . json_last_error_msg(), 400);
                }
                
                // Validar datos requeridos
                if (empty($data['nombre'])) {
                    throw new Exception('El nombre es requerido', 400);
                }

                $nombre = trim($data['nombre']);
                $descripcion = trim($data['descripcion'] ?? '');

                // Validar longitud
                if (strlen($nombre) > 100) {
                    throw new Exception('El nombre no puede exceder los 100 caracteres', 400);
                }
                if (strlen($descripcion) > 500) {
                    throw new Exception('La descripción no puede exceder los 500 caracteres', 400);
                }

                $stmt = $conn->prepare('INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)');
                $stmt->bind_param('ss', $nombre, $descripcion);
                
                if (!$stmt->execute()) {
                    throw new Exception('Error al crear la categoría: ' . $stmt->error);
                }
                
                $id = $stmt->insert_id;
                echo json_encode([
                    'success' => true,
                    'id' => $id,
                    'nombre' => $nombre,
                    'descripcion' => $descripcion
                ], JSON_UNESCAPED_UNICODE);
                
            } catch(Exception $e) {
                logError($e->getMessage(), ['method' => 'POST', 'data' => $data ?? null]);
                http_response_code($e->getCode() ?: 500);
                echo json_encode(['error' => $e->getMessage()]);
            }
            break;

        case 'PUT':
            try {
                if (!$id) {
                    throw new Exception('ID de categoría es requerido', 400);
                }

                // Validar existencia de la categoría
                if (!validateCategoria($conn, $id)) {
                    throw new Exception('La categoría no existe', 404);
                }

                // Obtener el contenido del body
                $json = file_get_contents('php://input');
                $data = json_decode($json, true);
                
                if (json_last_error() !== JSON_ERROR_NONE) {
                    throw new Exception('JSON inválido: ' . json_last_error_msg(), 400);
                }
                
                // Validar datos requeridos
                if (empty($data['nombre'])) {
                    throw new Exception('El nombre es requerido', 400);
                }

                $nombre = trim($data['nombre']);
                $descripcion = trim($data['descripcion'] ?? '');

                // Validar longitud
                if (strlen($nombre) > 100) {
                    throw new Exception('El nombre no puede exceder los 100 caracteres', 400);
                }
                if (strlen($descripcion) > 500) {
                    throw new Exception('La descripción no puede exceder los 500 caracteres', 400);
                }

                $stmt = $conn->prepare('UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?');
                $stmt->bind_param('ssi', $nombre, $descripcion, $id);
                
                if (!$stmt->execute()) {
                    throw new Exception('Error al actualizar la categoría: ' . $stmt->error);
                }
                
                echo json_encode([
                    'success' => true,
                    'id' => $id,
                    'nombre' => $nombre,
                    'descripcion' => $descripcion
                ], JSON_UNESCAPED_UNICODE);
                
            } catch(Exception $e) {
                logError($e->getMessage(), ['method' => 'PUT', 'id' => $id, 'data' => $data ?? null]);
                http_response_code($e->getCode() ?: 500);
                echo json_encode(['error' => $e->getMessage()]);
            }
            break;

        case 'DELETE':
            if (!$id) {
                throw new Exception('ID de categoría es requerido', 400);
            }

            // Verificar si la categoría existe
            $query = "SELECT id FROM categorias WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();

            if ($result->num_rows === 0) {
                throw new Exception('La categoría no existe', 404);
            }

            // Verificar si hay productos asociados
            $query = "SELECT COUNT(*) as count FROM productos WHERE categoria_id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            $row = $result->fetch_assoc();

            if ($row['count'] > 0) {
                throw new Exception('No se puede eliminar la categoría porque tiene productos asociados', 400);
            }

            // Eliminar la categoría
            $query = "DELETE FROM categorias WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $id);

            if (!$stmt->execute()) {
                throw new Exception('Error al eliminar la categoría: ' . $stmt->error);
            }

            echo json_encode([
                'success' => true,
                'message' => 'Categoría eliminada exitosamente'
            ]);
            break;

        default:
            throw new Exception('Método no permitido', 405);
    }
} catch (Exception $e) {
    logError('Error en categorias.php', [
        'error' => $e->getMessage(),
        'method' => $method,
        'id' => $id
    ]);
    http_response_code($e->getCode() ?: 500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}

$conn->close();
?> 