import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { createPortal } from 'react-dom';
import './Navbar.css';
import logoAppleMDQ from '../../assets/logo-apple-mdq.png';
import Login from '../Login/Login';
import { FaUser, FaBars, FaTimes, FaSignOutAlt, FaShoppingCart } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLoginClick = () => {
    setIsLoginModalOpen(true);
    setIsUserMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const scrollToContact = () => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const contactSection = document.getElementById('contact');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsMobileMenuOpen(false);
  };

  const scrollToTop = () => {
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="navbar-logo" onClick={scrollToTop}>
          <img src={logoAppleMDQ} alt="Logo" />
        </Link>
        
        <div className="navbar-links">
          <button onClick={scrollToTop} className="navbar-link">Inicio</button>
          <Link to="/catalogo" className="navbar-link">Catálogo</Link>
          <button onClick={scrollToContact} className="navbar-link">Contacto</button>
        </div>

        <div className="navbar-actions">
          <Link to="/carrito" className="cart-link">
            <FaShoppingCart />
            {cartItems.length > 0 && (
              <span className="cart-count">{cartItems.length}</span>
            )}
          </Link>
          {user ? (
            <div className={`user-menu ${isUserMenuOpen ? 'active' : ''}`}>
              <button className="user-menu-button" onClick={toggleUserMenu}>
                <FaUser />
                <span>{user.nombre}</span>
              </button>
              {isUserMenuOpen && (
                <div className="user-menu-dropdown">
                  <button 
                    className="user-menu-item logout-button"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt />
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="navbar-button" onClick={handleLoginClick}>
              Iniciar Sesión
            </button>
          )}
          <button className="mobile-menu-button" onClick={toggleMobileMenu}>
            {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </nav>

      <div className={`mobile-menu ${isMobileMenuOpen ? 'active' : ''}`}>
        <div className="mobile-menu-header">
          <Link to="/" className="navbar-logo" onClick={scrollToTop}>
            <img src={logoAppleMDQ} alt="Logo" />
          </Link>
          <button className="mobile-menu-close" onClick={toggleMobileMenu}>
            <FaTimes />
          </button>
        </div>
        <div className="mobile-menu-links">
          <button className="mobile-menu-link" onClick={scrollToTop}>Inicio</button>
          <Link to="/catalogo" className="mobile-menu-link" onClick={toggleMobileMenu}>Catálogo</Link>
          <button className="mobile-menu-link" onClick={scrollToContact}>Contacto</button>
          <Link to="/carrito" className="mobile-menu-link" onClick={toggleMobileMenu}>
            <FaShoppingCart />
            <span>Carrito {cartItems.length > 0 && `(${cartItems.length})`}</span>
          </Link>
          {user && (
            <button className="mobile-menu-link logout-button" onClick={handleLogout}>
              <FaSignOutAlt />
              <span>Cerrar Sesión</span>
            </button>
          )}
        </div>
      </div>

      {isLoginModalOpen && createPortal(
        <div className="modal-overlay" onClick={() => setIsLoginModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <Login onClose={() => setIsLoginModalOpen(false)} />
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default Navbar; 