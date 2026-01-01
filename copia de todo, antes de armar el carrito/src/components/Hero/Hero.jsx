import React from 'react';
import { useNavigate } from 'react-router-dom';
import iphoneRender from '../../assets/iphonerender.png';
import './Hero.css';

const Hero = () => {
  const navigate = useNavigate();
  const whatsappNumber = '5491124685515';
  const whatsappUrl = `https://api.whatsapp.com/send/?phone=${whatsappNumber}`;

  const handleWhatsAppClick = () => {
    window.open(whatsappUrl, '_blank');
  };

  return (
    <section className="hero">
      <div className="hero-background" />
      <div className="hero-container">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Tu Próximo 
              <br />
              iPhone
            </h1>
            <p className="hero-subtitle">
              La Mejor Tecnología Apple
              <br />
              Al Mejor Precio Del Mercado
              <br />
              Envíos a Todo el País
            </p>
            <div className="hero-buttons">
              <button className="hero-button primary" onClick={() => navigate('/catalogo')}>
                Ver catálogo
              </button>
              <button className="hero-button secondary" onClick={handleWhatsAppClick}>
                Conocer más
              </button>
            </div>
          </div>
          <div className="hero-image-wrapper">
            <img 
              src={iphoneRender} 
              alt="iPhone" 
              className="hero-image"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
