import React, { useState, useEffect } from 'react';
import './ProductFormModal.css';

const ProductFormModal = ({ product, onClose, onSave, API_URL }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    categoria_id: '',
    descripcion: '',
    imagenes: []
  });
  const [categorias, setCategorias] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchCategorias = async () => {
      try {
        const response = await fetch(`${API_URL}/categorias.php`);
        if (!response.ok) {
          throw new Error('Error al cargar las categorías');
        }
        const data = await response.json();
        if (data.success && Array.isArray(data.data)) {
          setCategorias(data.data);
        }
      } catch (error) {
        console.error('Error al cargar categorías:', error);
        setError('Error al cargar las categorías');
      }
    };

    fetchCategorias();

    if (product) {
      setFormData({
        nombre: product.nombre || '',
        precio: product.precio || '',
        categoria_id: product.categoria_id || '',
        descripcion: product.descripcion || '',
        imagenes: []
      });
      if (product.imagen) {
        setPreviewImages([product.imagen]);
      }
    }
  }, [product, API_URL]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError(null);
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      // Validar cantidad de imágenes (máximo 5)
      if (files.length + formData.imagenes.length > 5) {
        setError('No se pueden subir más de 5 imágenes');
        return;
      }

      // Validar tipos de archivo
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
      const invalidFiles = files.filter(file => !allowedTypes.includes(file.type));
      if (invalidFiles.length > 0) {
        setError('Solo se permiten imágenes JPG, PNG o GIF');
        return;
      }

      // Validar tamaño (1MB máximo por imagen)
      const oversizedFiles = files.filter(file => file.size > 1 * 1024 * 1024);
      if (oversizedFiles.length > 0) {
        setError('Las imágenes no deben superar los 1MB cada una');
        return;
      }

      setFormData(prev => ({
        ...prev,
        imagenes: [...prev.imagenes, ...files]
      }));
      
      // Crear previews de las imágenes
      const newPreviews = [];
      files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
          newPreviews.push(reader.result);
          if (newPreviews.length === files.length) {
            setPreviewImages(prev => [...prev, ...newPreviews]);
          }
      };
      reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      imagenes: prev.imagenes.filter((_, i) => i !== index)
    }));
    setPreviewImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    // Validar campos requeridos
    if (!formData.nombre.trim()) {
      setError('El nombre del producto es requerido');
      return;
    }
    if (!formData.categoria_id) {
      setError('La categoría es requerida');
      return;
    }
    if (!formData.precio || parseFloat(formData.precio) <= 0) {
      setError('El precio debe ser mayor a 0');
      return;
    }
    if (!formData.descripcion.trim()) {
      setError('La descripción es requerida');
      return;
    }
    if (!product && formData.imagenes.length === 0) {
      setError('Al menos una imagen es requerida para nuevos productos');
      return;
    }

    try {
      setIsLoading(true);
      await onSave(formData);
    } catch (error) {
      console.error('Error al guardar el producto:', error);
      setError(error.message || 'Error al guardar el producto');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>{product ? 'Editar Producto' : 'Agregar Producto'}</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nombre">Nombre *</label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Ingrese el nombre del producto"
              maxLength="100"
            />
          </div>

          <div className="form-group">
            <label htmlFor="precio">Precio *</label>
            <input
              type="number"
              id="precio"
              name="precio"
              value={formData.precio}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              disabled={isLoading}
              placeholder="Ingrese el precio del producto"
            />
          </div>

          <div className="form-group">
            <label htmlFor="categoria_id">Categoría *</label>
            <select
              id="categoria_id"
              name="categoria_id"
              value={formData.categoria_id}
              onChange={handleChange}
              required
              disabled={isLoading}
            >
              <option value="">Seleccione una categoría</option>
              {categorias.map(categoria => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="descripcion">Descripción *</label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Ingrese la descripción del producto"
              maxLength="500"
              rows="4"
            />
          </div>

          <div className="form-group">
            <label htmlFor="imagenes">Imágenes {!product && '*'}</label>
            <div className="image-upload">
              <input
                type="file"
                id="imagenes"
                name="imagenes"
                onChange={handleImageChange}
                accept="image/*"
                disabled={isLoading}
                multiple
              />
              <label htmlFor="imagenes">
                <span>Haga clic para seleccionar imágenes (máximo 5)</span>
              </label>
              {previewImages.length > 0 && (
                <div className="image-preview-container">
                  {previewImages.map((preview, index) => (
                    <div key={index} className="image-preview-wrapper">
                <div className="image-preview">
                        <img src={preview} alt={`Vista previa ${index + 1}`} />
                        <button
                          type="button"
                          className="remove-image"
                          onClick={() => removeImage(index)}
                          aria-label="Eliminar imagen"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={onClose} 
              disabled={isLoading}
              aria-label="Cancelar"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={isLoading}
              aria-label={isLoading ? 'Guardando...' : 'Guardar producto'}
            >
              {isLoading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal; 