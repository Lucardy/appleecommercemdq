import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaUser, FaLock, FaApple, FaTimes } from 'react-icons/fa';
import './Login.css';
import API_URL from '../../config';

const Login = ({ onClose }) => {
  const [nombre, setNombre] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(`${API_URL}/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre, password }),
        credentials: 'include'
      });

      const data = await response.json();

      if (data.success) {
        await login(data);
        onClose();
        navigate('/');
      } else {
        setError(data.error || 'Error al iniciar sesión');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Error al conectar con el servidor');
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="login-modal-container" onClick={handleOverlayClick}>
      <div className="login-modern-form">
        <button className="login-close-button" onClick={onClose}>
          <FaTimes />
        </button>
        <div className="login-modern-icon">
          <FaApple />
        </div>
        <h2>Iniciar Sesión</h2>
        {error && <div className="login-modern-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="login-modern-group">
            <FaUser />
            <input
              type="text"
              id="nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              placeholder="Nombre de usuario"
            />
          </div>
          <div className="login-modern-group">
            <FaLock />
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Contraseña"
            />
          </div>
          <button type="submit" className="login-modern-button">
            Iniciar Sesión
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
