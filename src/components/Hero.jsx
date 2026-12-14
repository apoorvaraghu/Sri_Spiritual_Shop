import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { allProducts } from '../data/products';
import '../styles/Hero.css';

// Original bracelet photos have name cards in them, so they are left out here.
const FORMS_SHOWN = ['spheres', 'silver', 'mala', 'tumbles', 'wands'];

// A fresh random mix of pieces on every visit, split into two rows.
const pickRows = () => {
  const pool = allProducts.filter((p) => FORMS_SHOWN.includes(p.formId));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return [pool.slice(0, 10), pool.slice(10, 20)];
};

const Hero = () => {
  const [rows] = useState(pickRows);

  const scrollToProducts = (e) => {
    e.preventDefault();
    const element = document.getElementById('products');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="hero">
      <div className="hero-sparkles" aria-hidden="true" />
      <div className="hero-content">
        <h2 className="hero-title">Welcome to Sri Spiritual Shop</h2>
        <p className="hero-subtitle">Your Gateway to Spiritual Awakening and Divine Blessings</p>
        <p className="hero-text">Authentic Crystals, Sacred Yantras, Genuine Rudrakshas & Traditional Puja Services</p>
        <a href="#products" className="cta-button" onClick={scrollToProducts}>
          Explore Our Collection
        </a>
      </div>

      <div className="hero-gallery">
        {rows.map((row, r) => (
          <div key={r} className="hero-marquee">
            {/* The row is rendered twice so the loop has no visible seam. */}
            <div className={`hero-track ${r ? 'hero-track--reverse' : ''}`}>
              {[...row, ...row].map((product, i) => (
                <Link
                  key={i}
                  to={`/product/${product.id}`}
                  className="hero-tile"
                  aria-hidden={i >= row.length}
                  tabIndex={i >= row.length ? -1 : 0}
                >
                  <img src={product.image} alt={product.name} />
                  <span>{product.crystalName}</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Hero;
