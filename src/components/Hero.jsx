import React from 'react';
import '../styles/Hero.css';

const Hero = () => {
  const scrollToProducts = (e) => {
    e.preventDefault();
    const element = document.getElementById('products');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="hero">
      <div className="hero-content">
        <h2 className="hero-title">Welcome to Sri Spiritual Shop</h2>
        <p className="hero-subtitle">Your Gateway to Spiritual Awakening and Divine Blessings</p>
        <p className="hero-text">Authentic Crystals, Sacred Yantras, Genuine Rudrakshas & Traditional Puja Services</p>
        <a href="#products" className="cta-button" onClick={scrollToProducts}>
          Explore Our Collection
        </a>
      </div>
    </section>
  );
};

export default Hero;
