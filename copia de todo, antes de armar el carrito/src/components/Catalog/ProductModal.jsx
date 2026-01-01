import React, { useState, useEffect } from 'react';
import './ProductModal.css';
import API_URL from '../../config';

const ProductModal = ({ product, onClose, isAdmin, onEdit, onDelete }) => {
  const [whatsappNumber, setWhatsappNumber] = useState('5491124685515');
  const [imageError, setImageError] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await fetch(`${API_URL}/config.php`);
        if (response.ok) {
          const data = await response.json();
          if (data.whatsapp) {
            setWhatsappNumber(data.whatsapp);
          }
        }
      } catch (error) {
        console.error('Error al cargar la configuración:', error);
      }
    };

    loadConfig();
  }, []);

  if (!product) return null;

  const getProductImage = (imagePath) => {
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    return process.env.NODE_ENV === 'production'
      ? `https://www.appleecommercemdq.com/${imagePath}`
      : `http://localhost/appleecommercemdq/${imagePath}`;
  };

  const handleWhatsAppClick = () => {
    const message = `Hola, estoy interesado en el producto: ${product.nombre} ($${parseFloat(product.precio).toFixed(2)})`;
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const handlePrevImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === 0 ? product.imagenes.length - 1 : prevIndex - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === product.imagenes.length - 1 ? 0 : prevIndex + 1
    );
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(price);
  };

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div className="product-modal-content" onClick={e => e.stopPropagation()}>
        <button className="close-button" onClick={onClose} aria-label="Cerrar modal">
          ×
        </button>
        <div className="modal-product">
          <div className="modal-image">
            {imageError ? (
              <div className="image-error">
                <span>Imagen no disponible</span>
              </div>
            ) : (
              <>
              <img 
                  src={getProductImage(product.imagenes[currentImageIndex])} 
                alt={product.nombre} 
                onError={handleImageError}
                loading="lazy"
              />
                {product.imagenes.length > 1 && (
                  <>
                    <button 
                      className="image-nav-button prev-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevImage();
                      }}
                      aria-label="Imagen anterior"
                    >
                      <i className="fas fa-chevron-left"></i>
                    </button>
                    <button 
                      className="image-nav-button next-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNextImage();
                      }}
                      aria-label="Siguiente imagen"
                    >
                      <i className="fas fa-chevron-right"></i>
                    </button>
                    <div className="image-counter">
                      {currentImageIndex + 1} / {product.imagenes.length}
                    </div>
                  </>
                )}
              </>
            )}
            {product.isNew && <span className="new-badge">Nuevo</span>}
          </div>
          <div className="modal-info">
            <h2>{product.nombre || 'Producto sin nombre'}</h2>
            <p className="modal-price">
              {formatPrice(product.precio || 0)}
            </p>
            <p className="modal-description">
              {product.descripcion || 'Sin descripción disponible'}
            </p>
            <div className="modal-actions">
              <button 
                className="whatsapp-button"
                onClick={handleWhatsAppClick}
                aria-label="Consultar por WhatsApp"
              >
                <i className="fab fa-whatsapp"></i>
                Consultar por WhatsApp
              </button>
            </div>
            {isAdmin && (
              <div className="admin-actions">
                <button 
                  className="edit-button"
                  onClick={() => onEdit(product)}
                  aria-label="Editar producto"
                >
                  Editar
                </button>
                <button 
                  className="delete-button"
                  onClick={() => onDelete(product.id)}
                  aria-label="Eliminar producto"
                >
                  Eliminar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal; 