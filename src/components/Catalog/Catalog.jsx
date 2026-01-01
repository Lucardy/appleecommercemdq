import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './Catalog.css';
import ProductModal from './ProductModal';
import ProductFormModal from './ProductFormModal';
import CategoryFormModal from './CategoryFormModal';
import API_URL from '../../config';

const Catalog = () => {
  const { user, loading } = useAuth();
  const { addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [sortBy, setSortBy] = useState('relevancia');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Efecto para cargar datos iniciales
  useEffect(() => {
    fetchProducts();
    fetchCategorias();
  }, []);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 615);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Efecto para depuración
  useEffect(() => {
    const filteredProducts = Array.isArray(products) ? products.filter(product => {
      const matchesCategory = selectedCategory === 'todos' || 
        product.categoria_id === parseInt(selectedCategory);
      return matchesCategory;
    }) : [];

    console.log('Productos cargados:', products);
    console.log('Categorías cargadas:', categorias);
    console.log('Productos filtrados:', filteredProducts);
  }, [products, categorias, selectedCategory]);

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
      setProducts(data);
    } catch (error) {
      console.error('Error:', error);
      setError(error.message || 'Error al cargar los productos. Por favor, intente nuevamente.');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategorias = async () => {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/categorias.php`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error al cargar las categorías: ${response.status}`);
      }

      const responseData = await response.json();
      if (!responseData.success) {
        throw new Error(responseData.error || 'Error desconocido al cargar las categorías');
      }

      const data = responseData.data;
      if (!Array.isArray(data)) {
        console.error('Los datos de categorías no son un array:', data);
        setCategorias([]);
        return;
      }
      setCategorias(data);
    } catch (error) {
      console.error('Error:', error);
      setError(error.message || 'Error al cargar las categorías. Por favor, intente nuevamente.');
      setCategorias([]);
    }
  };

  if (loading) {
    return <div>Cargando...</div>;
  }

  // Asegurarse de que products sea un array antes de usar filter
  const filteredProducts = Array.isArray(products) ? products.filter(product => {
    const matchesCategory = selectedCategory === 'todos' || 
      product.categoria_id === parseInt(selectedCategory);
    return matchesCategory;
  }) : [];

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'precio-asc':
        return parseFloat(a.precio) - parseFloat(b.precio);
      case 'precio-desc':
        return parseFloat(b.precio) - parseFloat(a.precio);
      case 'nuevos':
        return b.id - a.id;
      default:
        return 0;
    }
  });

  const handleSaveProduct = async (productData) => {
    try {
      setIsSaving(true);
      setError(null);
      console.log('Datos del producto a guardar:', productData);
      
      // Determinar si es edición o creación
      const isEditing = editingProduct !== null;
      const url = isEditing 
        ? `${API_URL}/productos.php?id=${editingProduct.id}`
        : `${API_URL}/productos.php`;

      // Preparar los datos para enviar
      const productDataToSend = {
        nombre: productData.nombre,
        precio: productData.precio,
        categoria_id: productData.categoria_id,
        descripcion: productData.descripcion,
        imagenes: []
      };

      // Procesar las imágenes
      if (productData.imagenes && productData.imagenes.length > 0) {
        for (const imagen of productData.imagenes) {
          if (imagen instanceof File) {
            try {
              const imagenBase64 = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                  const base64String = e.target.result;
                  if (!base64String.startsWith('data:image/')) {
                    reject(new Error('Formato de imagen inválido'));
                    return;
                  }
                  resolve(base64String);
                };
                reader.onerror = reject;
                reader.readAsDataURL(imagen);
              });
              productDataToSend.imagenes.push(imagenBase64);
            } catch (error) {
              console.error('Error al procesar la imagen:', error);
              // Si hay error con una imagen, continuamos con las demás
            }
          }
        }
      } else if (isEditing && editingProduct.imagen) {
        // Si estamos editando y no hay nuevas imágenes, mantener la imagen existente
        productDataToSend.imagenes = [editingProduct.imagen];
      }

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productDataToSend)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al guardar el producto');
      }

      const result = await response.json();
      if (result.success) {
        await fetchProducts();
        setShowAddProduct(false);
        setEditingProduct(null);
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddProduct = () => {
    setShowAddProduct(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowAddProduct(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      try {
        setIsSaving(true);
        setError(null);
        
        const response = await fetch(`${API_URL}/productos.php?id=${productId}`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Error al eliminar el producto');
        }

        await fetchProducts();
      } catch (error) {
        console.error('Error:', error);
        setError(error.message);
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
  };

  const sortOptions = [
    { id: 'relevancia', name: 'Relevancia' },
    { id: 'precio-asc', name: 'Precio: Menor a Mayor' },
    { id: 'precio-desc', name: 'Precio: Mayor a Menor' },
    { id: 'nuevos', name: 'Más nuevos' }
  ];

  const handleAddCategory = () => {
    setEditingCategory(null);
    setShowCategoryModal(true);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setShowCategoryModal(true);
  };

  const handleCategorySave = async (categoryData) => {
    try {
      setIsSaving(true);
      setError(null);
      
      const url = categoryData.id 
        ? `${API_URL}/categorias.php?id=${categoryData.id}`
        : `${API_URL}/categorias.php`;

      const response = await fetch(url, {
        method: categoryData.id ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(categoryData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al guardar la categoría');
      }

      const result = await response.json();
      if (result.success) {
        await fetchCategorias();
        setShowCategoryModal(false);
        setEditingCategory(null);
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const getProductImage = (product) => {
    if (product.imagenes && product.imagenes.length > 0) {
      // Tomar la primera imagen del array
      const primeraImagen = product.imagenes[0];
      // Si la imagen ya incluye la ruta completa, usarla directamente
      if (primeraImagen && primeraImagen.startsWith('http')) {
        return primeraImagen;
      }
      // Si no, construir la ruta completa según el entorno
      return process.env.NODE_ENV === 'production'
        ? `https://www.appleecommercemdq.com/${primeraImagen}`
        : `http://localhost/appleecommercemdq/${primeraImagen}`;
    }
    return '/uploads/no-image.png';
  };

  const handleDeleteCategory = async (categoryId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta categoría?')) {
      try {
        setIsSaving(true);
        setError(null);
        
        const response = await fetch(`${API_URL}/categorias.php?id=${categoryId}`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Error al eliminar la categoría');
        }

        await fetchCategorias();
      } catch (error) {
        console.error('Error:', error);
        setError(error.message);
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    alert('Producto agregado al carrito');
  };

  return (
    <section className="catalog" id="catalog">
      <div className="catalog-wrapper">
        <div className="catalog-header">
          <h1>Nuestro Catálogo</h1>
          <p>Descubre nuestra selección de productos exclusivos</p>
          {user && user.rol === 'admin' && (
            <div className="admin-actions">
              <button 
                className="admin-button"
                onClick={handleAddProduct}
              >
                Agregar Producto
              </button>
              <button 
                className="admin-button"
                onClick={handleAddCategory}
              >
                Gestionar Categorías
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="loading-message">Cargando productos...</div>
        ) : (
          <div className="catalog-content">
            <div className="filters-sidebar">
              <div className="filter-section">
                <h3>Categorías</h3>
                <div className="category-list">
                  <button
                    className={`category-button ${selectedCategory === 'todos' ? 'active' : ''}`}
                    onClick={() => setSelectedCategory('todos')}
                  >
                    Todos los productos
                  </button>
                  {categorias.map(categoria => (
                    <div key={categoria.id} className="category-item">
                      <button
                        className={`category-button ${selectedCategory === categoria.id.toString() ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(categoria.id.toString())}
                      >
                        {categoria.nombre}
                      </button>
                      {user && user.rol === 'admin' && (
                        <div className="category-actions">
                          <button
                            className="delete-category-button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCategory(categoria.id);
                            }}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="products-section">
              <div className="products-header">
                <div className="products-count">
                  Mostrando {sortedProducts.length} productos
                </div>
                <div className="sort-options">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="sort-select"
                  >
                    {sortOptions.map(option => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="products-grid">
                {sortedProducts.length > 0 ? (
                  sortedProducts.map(product => (
                    <div 
                      key={product.id} 
                      className="product-card"
                      onClick={() => handleProductClick(product)}
                    >
                      <div className="product-image">
                        <img 
                          src={getProductImage(product)} 
                          alt={product.nombre}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/uploads/no-image.png';
                          }}
                        />
                      </div>
                      <div className="product-info">
                        <h3>{product.nombre}</h3>
                        <p className="product-price">${parseInt(product.precio).toLocaleString()}</p>
                        <button 
                          className="catalog-add-to-cart-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(product);
                          }}
                        >
                          {isMobile ? 'Agregar' : 'Agregar al carrito'}
                        </button>
                        {user && (
                          <div className="product-actions">
                            <button 
                              className="edit-button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditProduct(product);
                              }}
                            >
                              <i className="fas fa-edit"></i>
                              Editar
                            </button>
                            <button 
                              className="delete-button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteProduct(product.id);
                              }}
                            >
                              <i className="fas fa-trash"></i>
                              Eliminar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-products">
                    No se encontraron productos
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="catalog-decoration">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
        <div className="circle circle-3"></div>
      </div>

      {selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          onClose={handleCloseModal}
          isAdmin={user && user.rol === 'admin'}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
        />
      )}

      {showAddProduct && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => {
            setShowAddProduct(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
          API_URL={API_URL}
        />
      )}

      {showCategoryModal && (
        <CategoryFormModal
          category={editingCategory}
          onClose={() => {
            setShowCategoryModal(false);
            setEditingCategory(null);
          }}
          onSave={handleCategorySave}
          API_URL={API_URL}
        />
      )}
    </section>
  );
};

export default Catalog; 