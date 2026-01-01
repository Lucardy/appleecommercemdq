import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './FeaturedProducts.css';
import API_URL from '../../config';

const FeaturedProducts = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetch(`${API_URL}/productos.php`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error al cargar los productos: ${response.status}`);
      }

      const responseData = await response.json();
      if (!responseData.success) {
        throw new Error(responseData.error || 'Error desconocido al cargar los productos');
      }

      const data = responseData.data;
      if (!Array.isArray(data)) {
        console.error('Los datos recibidos no son un array:', data);
        setProducts([]);
        return;
      }

      setProducts(data.slice(0, 3));
    } catch (error) {
      console.error('Error:', error);
      setError(error.message || 'Error al cargar los productos. Por favor, intente nuevamente.');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const getProductImage = (product) => {
    if (product.imagenes && product.imagenes.length > 0) {
      const primeraImagen = product.imagenes[0];
      if (primeraImagen && primeraImagen.startsWith('http')) {
        return primeraImagen;
      }
      return process.env.NODE_ENV === 'production'
        ? `https://www.appleecommercemdq.com/${primeraImagen}`
        : `http://localhost/appleecommercemdq/${primeraImagen}`;
    }
    return '/uploads/no-image.png';
  };

  if (isLoading) {
    return <div className="featured-loading">Cargando productos...</div>;
  }

  if (error) {
    return <div className="featured-error">{error}</div>;
  }

  return (
    <section className="featured-products">
      <div className="featured-header">
        <h2>Productos Destacados</h2>
        <p>Conocé los modelos más buscados y elegidos</p>
      </div>

      <div className="featured-grid">
        {products.map(product => (
          <div key={product.id} className="featured-card">
            <div className="featured-image">
              <img 
                src={getProductImage(product)} 
                alt={product.nombre}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/uploads/no-image.png';
                }}
              />
            </div>
            <div className="featured-info">
              <h3>{product.nombre}</h3>
              <p className="featured-price">${parseInt(product.precio).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="featured-actions">
        <Link to="/catalogo" className="view-all-button">
          Ver todo el catálogo
          <i className="fas fa-arrow-right"></i>
        </Link>
      </div>
    </section>
  );
};

export default FeaturedProducts;
