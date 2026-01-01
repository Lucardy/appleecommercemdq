import React from 'react';
import { FaPhone, FaMapMarkerAlt, FaClock, FaFacebook, FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa';
import './Contact.css';

const Contact = () => {
  const whatsappNumber = '5491124685515';
  const whatsappUrl = `https://api.whatsapp.com/send/?phone=${whatsappNumber}`;

  return (
    <section className="contact" id="contact">
      <div className="contact-container">
        <div className="contact-header">
          <h2>Contáctanos</h2>
          <p>Estamos aquí para ayudarte con cualquier consulta que tengas</p>
        </div>

        <div className="contact-grid">
          <div className="contact-details">
            <div className="contact-block">
              <div className="icon-wrapper">
                <FaPhone className="icon" />
              </div>
              <div className="info-content">
                <h3>Teléfono</h3>
                <a href={whatsappUrl} target="_blank" rel="noreferrer">
                  +54 9 11 2468-5515
                </a>
              </div>
            </div>

            <div className="contact-block">
              <div className="icon-wrapper">
                <FaClock className="icon" />
              </div>
              <div className="info-content">
                <h3>Horario de Atención</h3>
                <p>Lunes a Viernes: 9:00 - 18:00</p>
              </div>
            </div>

            <div className="contact-block">
              <div className="icon-wrapper">
                <FaMapMarkerAlt className="icon" />
              </div>
              <div className="info-content">
                <h3>Ubicación</h3>
                <p>Rivadavia 2450, Mar del Plata</p>
              </div>
            </div>
          </div>

          <div className="social-section">
            <h3>Conecta con Nosotros</h3>
            <div className="social-icons">
              {/* <a href="https://www.facebook.com/ladivme" target="_blank" rel="noreferrer" className="social-link">
                <FaFacebook className="icon facebook" />
                <span>Facebook</span>
              </a> */}
              <a href="https://www.instagram.com/apple.ecommercemdq" target="_blank" rel="noreferrer" className="social-link">
                <FaInstagram className="icon instagram" />
                <span>Instagram</span>
              </a>
              {/* <a href="https://www.tiktok.com/@ladivme" target="_blank" rel="noreferrer" className="social-link">
                <FaTiktok className="icon tiktok" />
                <span>TikTok</span>
              </a> */}
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="social-link">
                <FaWhatsapp className="icon whatsapp" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="contact-notice">
        <i className="fas fa-info-circle"></i>
        Importante: Para visitar nuestro local, es necesario coordinar una cita previa a través de WhatsApp. 
        Esto nos permite brindarte la mejor atención personalizada.
      </div>

      <div className="map-container">
        <iframe
          title="Ubicación en Google Maps"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3739.0032190813567!2d-57.55556328305264!3d-37.99779192028959!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9584dc0271c608c7%3A0xc637612e2346f0b3!2sRivadavia%202450%2C%20B7600%20Mar%20del%20Plata%2C%20Provincia%20de%20Buenos%20Aires!5e0!3m2!1ses!2sar!4v1746505093813!5m2!1ses!2sar"
          width="100%"
          height="450"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    </section>
  );
};

export default Contact;





