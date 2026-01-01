import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import './Cart.css';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, getTotal } = useCart();
  const [formData, setFormData] = useState({
    tipoEnvio: 'retiro',
    nombre: '',
    telefono: '',
    provincia: '',
    localidad: '',
    calle: '',
    numero: '',
    codigoPostal: '',
    aclaraciones: '',
    metodoPago: 'efectivo'
  });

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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const generarMensajePedido = () => {
    const productos = cartItems.map(item => 
      `- ${item.nombre} x${item.quantity} ($${item.precio} c/u)`
    ).join('\n');

    const total = getTotal();

    const metodoPagoTexto = {
      efectivo: 'Efectivo',
      transferencia: 'Transferencia',
      tarjeta: 'Tarjeta de Crédito'
    }[formData.metodoPago];

    const tipoEnvioTexto = {
      domicilio: 'Envío a Domicilio',
      sucursal: 'Envío a Sucursal',
      retiro: 'Retiro por Oficina Comercial'
    }[formData.tipoEnvio];

    let mensaje = `*Nuevo Pedido*\n\n*Productos:*\n${productos}\n\n*Total:* $${total}\n\n*Tipo de Envío:*\n${tipoEnvioTexto}\n\n*Datos del Cliente:*\n- Nombre: ${formData.nombre}\n- Teléfono: ${formData.telefono}\n\n`;

    if (formData.tipoEnvio !== 'retiro') {
      mensaje += `*Dirección de Envío:*\n- Provincia: ${formData.provincia}\n- Localidad: ${formData.localidad}\n- Calle: ${formData.calle} ${formData.numero}\n- Código Postal: ${formData.codigoPostal}\n\n`;
    }

    mensaje += `*Aclaraciones:*\n${formData.aclaraciones}\n\n*Método de Pago:*\n${metodoPagoTexto}`;

    return mensaje;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const mensaje = generarMensajePedido();
    const numeroWhatsApp = '5492231234567'; // Reemplazar con el número correcto
    const whatsappUrl = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleCopyOrder = () => {
    const mensaje = generarMensajePedido();
    navigator.clipboard.writeText(mensaje)
      .then(() => {
        alert('Pedido copiado al portapapeles');
      })
      .catch(err => {
        console.error('Error al copiar el texto: ', err);
        alert('Error al copiar el pedido');
      });
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-container">
        <h2>Carrito de Compras</h2>
        <p>Tu carrito está vacío</p>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h2>Carrito de Compras</h2>
      <div className="cart-content">
        <div className="cart-items">
          {cartItems.map((item) => (
            <div key={item.id} className="cart-item">
              <img 
                src={getProductImage(item)} 
                alt={item.nombre} 
                className="cart-item-image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/uploads/no-image.png';
                }}
              />
              <div className="cart-item-details">
                <h3>{item.nombre}</h3>
                <p>Precio: ${item.precio}</p>
                <div className="quantity-controls">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                </div>
                <button 
                  className="remove-button"
                  onClick={() => removeFromCart(item.id)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <div className="cart-total">
            <h3>Total: ${getTotal()}</h3>
          </div>

          <form className="checkout-form" onSubmit={handleSubmit}>
            <h3>Información de Envío</h3>
            
            <div className="form-group">
              <label>Tipo de Envío *</label>
              <div className="shipping-methods">
                <label className="shipping-method">
                  <input
                    type="radio"
                    name="tipoEnvio"
                    value="retiro"
                    checked={formData.tipoEnvio === 'retiro'}
                    onChange={handleInputChange}
                  />
                  Retiro por Oficina Comercial
                </label>
                <label className="shipping-method">
                  <input
                    type="radio"
                    name="tipoEnvio"
                    value="domicilio"
                    checked={formData.tipoEnvio === 'domicilio'}
                    onChange={handleInputChange}
                  />
                  Envío a Domicilio
                </label>
                <label className="shipping-method">
                  <input
                    type="radio"
                    name="tipoEnvio"
                    value="sucursal"
                    checked={formData.tipoEnvio === 'sucursal'}
                    onChange={handleInputChange}
                  />
                  Envío a Sucursal
                </label>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="nombre">Nombre Completo *</label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="telefono">Teléfono *</label>
              <input
                type="tel"
                id="telefono"
                name="telefono"
                value={formData.telefono}
                onChange={handleInputChange}
                required
              />
            </div>

            {(formData.tipoEnvio === 'domicilio' || formData.tipoEnvio === 'sucursal') && (
              <>
                <h3>Dirección de Envío</h3>
                
                <div className="form-group">
                  <label htmlFor="provincia">Provincia *</label>
                  <input
                    type="text"
                    id="provincia"
                    name="provincia"
                    value={formData.provincia}
                    onChange={handleInputChange}
                    required={formData.tipoEnvio !== 'retiro'}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="localidad">Localidad *</label>
                  <input
                    type="text"
                    id="localidad"
                    name="localidad"
                    value={formData.localidad}
                    onChange={handleInputChange}
                    required={formData.tipoEnvio !== 'retiro'}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="calle">Calle *</label>
                    <input
                      type="text"
                      id="calle"
                      name="calle"
                      value={formData.calle}
                      onChange={handleInputChange}
                      required={formData.tipoEnvio !== 'retiro'}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="numero">Número *</label>
                    <input
                      type="text"
                      id="numero"
                      name="numero"
                      value={formData.numero}
                      onChange={handleInputChange}
                      required={formData.tipoEnvio !== 'retiro'}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="codigoPostal">Código Postal *</label>
                  <input
                    type="text"
                    id="codigoPostal"
                    name="codigoPostal"
                    value={formData.codigoPostal}
                    onChange={handleInputChange}
                    required={formData.tipoEnvio !== 'retiro'}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="aclaraciones">Aclaraciones</label>
              <textarea
                id="aclaraciones"
                name="aclaraciones"
                value={formData.aclaraciones}
                onChange={handleInputChange}
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Método de Pago *</label>
              <div className="payment-methods">
                <label className="payment-method">
                  <input
                    type="radio"
                    name="metodoPago"
                    value="efectivo"
                    checked={formData.metodoPago === 'efectivo'}
                    onChange={handleInputChange}
                  />
                  Efectivo
                </label>
                <label className="payment-method">
                  <input
                    type="radio"
                    name="metodoPago"
                    value="transferencia"
                    checked={formData.metodoPago === 'transferencia'}
                    onChange={handleInputChange}
                  />
                  Transferencia
                </label>
                <label className="payment-method">
                  <input
                    type="radio"
                    name="metodoPago"
                    value="tarjeta"
                    checked={formData.metodoPago === 'tarjeta'}
                    onChange={handleInputChange}
                  />
                  Tarjeta de Crédito
                </label>
              </div>
            </div>

            <div className="button-group">
              <button type="submit" className="whatsapp-button">
                <i className="fab fa-whatsapp"></i>
                Enviar pedido por WhatsApp
              </button>
              <button type="button" className="copy-button" onClick={handleCopyOrder}>
                <i className="far fa-copy"></i>
                Copiar pedido
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Cart; 