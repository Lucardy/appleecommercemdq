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
function validateCategoria($conn, $categoria_id) {
    $query = "SELECT id FROM categorias WHERE id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $categoria_id);
    $stmt->execute();
    $result = $stmt->get_result();
    return $result->num_rows > 0;
}

// Función para validar la existencia de un producto
function validateProducto($conn, $id) {
    $query = "SELECT id FROM productos WHERE id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    return $result->num_rows > 0;
}

// Función para manejar la carga de múltiples imágenes
function handleMultipleImageUpload($images) {
    if (empty($images) || !is_array($images)) {
        return '';
    }

    $uploadedImages = [];
    foreach ($images as $base64Image) {
        if (empty($base64Image)) continue;

    // Extraer el tipo MIME y los datos base64
    if (preg_match('/^data:image\/(\w+);base64,/', $base64Image, $type)) {
        $data = substr($base64Image, strpos($base64Image, ',') + 1);
        $type = strtolower($type[1]); // jpg, png, gif

        if (!in_array($type, ['jpeg', 'jpg', 'png', 'gif'])) {
            throw new Exception('Tipo de archivo no permitido. Solo se aceptan JPG, PNG y GIF.', 400);
        }

        $data = base64_decode($data);
        if ($data === false) {
            throw new Exception('Error al decodificar la imagen base64', 400);
        }

        // Verificar tamaño (1MB máximo)
        if (strlen($data) > 1 * 1024 * 1024) {
            throw new Exception('El archivo es demasiado grande. Máximo 1MB.', 400);
        }

        // Ruta relativa al directorio del proyecto
        $uploadDir = dirname(__DIR__) . '/uploads/';
        if (!file_exists($uploadDir)) {
            if (!mkdir($uploadDir, 0777, true)) {
                throw new Exception('No se pudo crear el directorio de uploads', 500);
            }
        }

        $filename = uniqid() . '.' . $type;
        $filepath = $uploadDir . $filename;

        if (!file_put_contents($filepath, $data)) {
            throw new Exception('Error al guardar la imagen.', 500);
        }

            $uploadedImages[] = 'uploads/' . $filename;
        }
    }

    return implode(',', $uploadedImages);
}

try {
    $method = $_SERVER['REQUEST_METHOD'];
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;

    switch ($method) {
        case 'GET':
            try {
                $query = "SELECT p.*, c.nombre as categoria_nombre 
                         FROM productos p 
                         LEFT JOIN categorias c ON p.categoria_id = c.id";
                
                logError('Ejecutando consulta: ' . $query);
                
                $result = $conn->query($query);
                
                if (!$result) {
                    logError('Error en la consulta SQL', ['error' => $conn->error]);
                    throw new Exception('Error al obtener los productos: ' . $conn->error, 500);
                }
                
                $products = [];
                while ($row = $result->fetch_assoc()) {
                    // Asegurarse de que los valores numéricos sean del tipo correcto
                    $row['id'] = intval($row['id']);
                    $row['categoria_id'] = intval($row['categoria_id']);
                    $row['precio'] = floatval($row['precio']);
                    // Convertir la cadena de imágenes en un array
                    $row['imagenes'] = $row['imagen'] ? explode(',', $row['imagen']) : [];
                    unset($row['imagen']); // Eliminar la columna imagen original
                    $products[] = $row;
                }
                
                logError('Productos obtenidos exitosamente', ['count' => count($products)]);
                
                echo json_encode([
                    'success' => true,
                    'data' => $products
                ]);
                exit;
            } catch (Exception $e) {
                logError('Error en GET /productos', ['error' => $e->getMessage()]);
                http_response_code($e->getCode() ?: 500);
                echo json_encode([
                    'success' => false,
                    'error' => $e->getMessage()
                ]);
                exit;
            }
            break;

        case 'POST':
            try {
                // Obtener datos JSON
                $jsonData = file_get_contents("php://input");
                $data = json_decode($jsonData, true);

                if (json_last_error() !== JSON_ERROR_NONE) {
                    throw new Exception('Error al decodificar JSON: ' . json_last_error_msg(), 400);
                }

                $nombre = $data['nombre'] ?? '';
                $precio = floatval($data['precio'] ?? 0);
                $categoria_id = intval($data['categoria_id'] ?? 0);
                $descripcion = $data['descripcion'] ?? '';
                $imagenes = $data['imagenes'] ?? [];

                // Validar campos requeridos
                if (empty($nombre) || empty($categoria_id)) {
                    throw new Exception('Nombre y categoría son campos requeridos', 400);
                }

                // Validar existencia de la categoría
                if (!validateCategoria($conn, $categoria_id)) {
                    throw new Exception('La categoría especificada no existe', 400);
                }

                // Procesar y guardar las imágenes
                $imagenesString = handleMultipleImageUpload($imagenes);

                // Insertar nuevo producto
                $query = "INSERT INTO productos (nombre, precio, categoria_id, descripcion, imagen) 
                         VALUES (?, ?, ?, ?, ?)";
                
                $stmt = $conn->prepare($query);
                if (!$stmt) {
                    throw new Exception('Error al preparar la consulta: ' . $conn->error);
                }
                
                $stmt->bind_param("sdiss", $nombre, $precio, $categoria_id, $descripcion, $imagenesString);
                
                if (!$stmt->execute()) {
                    throw new Exception('Error al crear el producto: ' . $stmt->error);
                }

                $newId = $stmt->insert_id;

                // Obtener el producto creado
                $query = "SELECT p.*, c.nombre as categoria_nombre 
                         FROM productos p 
                         LEFT JOIN categorias c ON p.categoria_id = c.id 
                         WHERE p.id = ?";
                
                $stmt = $conn->prepare($query);
                $stmt->bind_param("i", $newId);
                $stmt->execute();
                $result = $stmt->get_result();
                $producto = $result->fetch_assoc();
                $producto['imagenes'] = $producto['imagen'] ? explode(',', $producto['imagen']) : [];
                unset($producto['imagen']); // Eliminar la columna imagen original

                echo json_encode([
                    'success' => true,
                    'message' => 'Producto creado exitosamente',
                    'data' => $producto
                ]);

            } catch (Exception $e) {
                logError('Error en POST /productos', ['error' => $e->getMessage()]);
                http_response_code($e->getCode() ?: 500);
                echo json_encode([
                    'success' => false,
                    'error' => $e->getMessage()
                ]);
            }
            break;

        case 'PUT':
            if (!$id) {
                throw new Exception('ID del producto es requerido para actualizar', 400);
            }

            try {
            // Validar existencia del producto
            if (!validateProducto($conn, $id)) {
                throw new Exception('El producto especificado no existe', 404);
            }

            // Obtener datos JSON
            $jsonData = file_get_contents("php://input");
                logError('Datos recibidos en PUT', ['json' => $jsonData]);
                
            $data = json_decode($jsonData, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new Exception('Error al decodificar JSON: ' . json_last_error_msg(), 400);
            }

            $nombre = $data['nombre'] ?? '';
            $precio = floatval($data['precio'] ?? 0);
            $categoria_id = intval($data['categoria_id'] ?? 0);
            $descripcion = $data['descripcion'] ?? '';
                $imagen = $data['imagen'] ?? null;

            // Validar campos requeridos
            if (empty($nombre) || empty($categoria_id)) {
                throw new Exception('Nombre y categoría son campos requeridos', 400);
            }

            // Validar existencia de la categoría
            if (!validateCategoria($conn, $categoria_id)) {
                throw new Exception('La categoría especificada no existe', 400);
            }

            // Actualizar producto
            $query = "UPDATE productos SET 
                     nombre = ?, 
                     precio = ?, 
                     categoria_id = ?, 
                     descripcion = ?" . 
                     ($imagen ? ", imagen = ?" : "") . 
                     " WHERE id = ?";
            
                logError('Query de actualización', ['query' => $query]);
                
            $stmt = $conn->prepare($query);
            if (!$stmt) {
                throw new Exception('Error al preparar la consulta: ' . $conn->error);
            }
            
            if ($imagen) {
                    $stmt->bind_param("sdissi", $nombre, $precio, $categoria_id, $descripcion, $imagen, $id);
            } else {
                $stmt->bind_param("sdisi", $nombre, $precio, $categoria_id, $descripcion, $id);
            }
            
            if (!$stmt->execute()) {
                throw new Exception('Error al actualizar el producto: ' . $stmt->error);
            }

            // Obtener el producto actualizado
            $query = "SELECT p.*, c.nombre as categoria_nombre 
                     FROM productos p 
                     LEFT JOIN categorias c ON p.categoria_id = c.id 
                     WHERE p.id = ?";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            $producto = $result->fetch_assoc();

            echo json_encode([
                'success' => true,
                'message' => 'Producto actualizado exitosamente',
                'data' => $producto
            ]);
            } catch (Exception $e) {
                logError('Error en PUT /productos', ['error' => $e->getMessage()]);
                http_response_code($e->getCode() ?: 500);
                echo json_encode([
                    'success' => false,
                    'error' => $e->getMessage()
                ]);
            }
            break;

        case 'DELETE':
            if (!$id) {
                throw new Exception('ID del producto es requerido para eliminar', 400);
            }

            // Validar existencia del producto
            if (!validateProducto($conn, $id)) {
                throw new Exception('El producto especificado no existe', 404);
            }

            // Obtener la ruta de la imagen antes de eliminar el producto
            $query = "SELECT imagen FROM productos WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            $producto = $result->fetch_assoc();

            // Eliminar la imagen si existe
            if ($producto['imagen']) {
                $imagenPath = __DIR__ . '/' . $producto['imagen'];
                if (file_exists($imagenPath)) {
                    unlink($imagenPath);
                }
            }

            // Eliminar el producto
            $query = "DELETE FROM productos WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $id);
            
            if (!$stmt->execute()) {
                throw new Exception('Error al eliminar el producto: ' . $stmt->error);
            }

            echo json_encode([
                'success' => true,
                'message' => 'Producto eliminado exitosamente'
            ]);
            break;

        default:
            throw new Exception('Método no permitido', 405);
    }
} catch (Exception $e) {
    logError('Error en productos.php', ['error' => $e->getMessage()]);
    http_response_code($e->getCode() ?: 500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?> 