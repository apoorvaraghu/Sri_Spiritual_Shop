import React from 'react';
import '../styles/Footer.css';

const Footer = () => {
  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>🕉️ Sri Spiritual Shop</h3>
            <p>Bringing divine blessings and spiritual wellness to your life through authentic products and sacred services.</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#home" onClick={(e) => scrollToSection(e, 'home')}>Home</a></li>
              <li><a href="#products" onClick={(e) => scrollToSection(e, 'products')}>Products</a></li>
              <li><a href="#pujas" onClick={(e) => scrollToSection(e, 'pujas')}>Puja Services</a></li>
              <li><a href="#about" onClick={(e) => scrollToSection(e, 'about')}>About Us</a></li>
              <li><a href="#contact" onClick={(e) => scrollToSection(e, 'contact')}>Contact</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Our Products</h4>
            <ul>
              <li>Healing Crystals</li>
              <li>Sacred Yantras</li>
              <li>Authentic Rudrakshas</li>
              <li>Spiritual Accessories</li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Puja Services</h4>
            <ul>
              <li>Rudrabhishekam</li>
              <li>Navagraha Puja</li>
              <li>Lakshmi Puja</li>
              <li>Custom Ceremonies</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 Sri Spiritual Shop. All rights reserved. | Designed with 🙏 and devotion</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
