import React from 'react';
import './About.css';
import iphoneSealed from '../../assets/iphone-sealed.png';
import iphoneTester from '../../assets/iphone-tester.png';

const About = () => {
  return (
    <section className="about-section">
      <div className="about-background"></div>
      <div className="about-container">
        <div className="about-header">
          <h2 className="about-title">Sobre Nosotros</h2>
          <p className="about-description">
            En Apple Ecommerce Mdq nos especializamos en la venta de importación de iPhone en caja sellada y los modelos tester de exhibición, ofreciéndote la mejor tecnología Apple al mejor precio garantizado y llevamos nuestro compromiso con la calidad y la atención personalizada a cada rincón del país.
          </p>
        </div>

        <div className="about-content">
          <div className="about-card">
            <div className="about-image-wrapper">
              <img 
                src={iphoneSealed} 
                alt="iPhone en caja sellada" 
                className="about-image"
              />
            </div>
            <div className="about-text">
              <h3>iPhone en Caja Sellada</h3>
              <p>
                Ofrecemos iPhones completamente nuevos y sellados, garantizando la máxima calidad y autenticidad. Cada dispositivo viene con su caja original, accesorios y garantía oficial de Apple.
              </p>
            </div>
          </div>

          <div className="about-card">
            <div className="about-image-wrapper">
              <img 
                src={iphoneTester} 
                alt="iPhone modelo tester" 
                className="about-image"
              />
            </div>
            <div className="about-text">
              <h3>Modelos Tester de Exhibición</h3>
              <p>
                Disponemos de modelos tester de exhibición en excelente estado, perfectos para quienes buscan la experiencia Apple a un precio más accesible, sin comprometer la calidad y el rendimiento.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About; 