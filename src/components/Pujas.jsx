import React from 'react';
import { useCart } from '../context/CartContext';
import '../styles/Pujas.css';

const Pujas = () => {
  const { addToCart } = useCart();
  const pujasData = [
    {
      id: 1,
      icon: '🔱',
      title: 'Rudrabhishekam',
      image: '/images/pujas/Rudrabhisheka.png',
      description: 'Sacred ritual worship of Lord Shiva with abhishekam (holy bath) using milk, honey, ghee, and other sacred items. Brings peace, prosperity, and removes negative energies.',
      benefits: [
        'Removes obstacles and negativity',
        'Brings inner peace and clarity',
        'Fulfills wishes and desires',
        'Protects from evil influences'
      ]
    },
    {
      id: 2,
      icon: '🌟',
      title: 'Navagraha Puja',
      image: '/images/pujas/Navagraha Puja.png',
      description: 'Worship of the nine celestial planets (Navagrahas) to reduce malefic effects and enhance positive planetary influences in your life. Recommended based on your horoscope.',
      benefits: [
        'Mitigates planetary doshas',
        'Brings harmony and balance',
        'Improves health and prosperity',
        'Removes astrological obstacles'
      ]
    },
    {
      id: 3,
      icon: '🪷',
      title: 'Lakshmi Puja',
      image: '/images/pujas/Lakshmi Puja.png',
      description: 'Worship of Goddess Lakshmi, the deity of wealth and prosperity. Ideal for business success, financial growth, and overall abundance in life.',
      benefits: [
        'Attracts wealth and prosperity',
        'Business growth and success',
        'Financial stability',
        'Overall abundance and happiness'
      ]
    },
    {
      id: 4,
      icon: '🙏',
      title: 'Ganesha Puja',
      image: '/images/pujas/Ganesha Puja.png',
      description: 'Worship of Lord Ganesha, the remover of obstacles. Ideal for new beginnings, success in endeavors, and removing hurdles from life.',
      benefits: [
        'Removes obstacles in life',
        'Success in new ventures',
        'Wisdom and intellect',
        'Good fortune and blessings'
      ]
    }
  ];

  const handlePujaBooking = (puja) => {
    // Add fixed pricing for puja services
    const pujaPrice = {
      'Rudrabhishekam': '₹2,100 - ₹5,100',
      'Navagraha Puja': '₹3,100 - ₹7,100',
      'Lakshmi Puja': '₹1,500 - ₹3,500',
      'Ganesha Puja': '₹1,100 - ₹2,500'
    };

    addToCart({
      id: puja.id,
      name: puja.title,
      priceRange: pujaPrice[puja.title] || '₹1,500 - ₹5,000',
      image: puja.image,
      type: 'puja'
    });
  };

  return (
    <section id="pujas" className="pujas-section">
      <div className="container">
        <h2 className="section-title">Sacred Puja Services</h2>
        <p className="section-subtitle">Traditional Vedic rituals performed by experienced priests</p>
        
        <div className="pujas-grid">
          {pujasData.map((puja) => (
            <div key={puja.id} className="puja-card">
              {puja.image && (
                <div className="puja-image-wrapper">
                  <img 
                    src={puja.image} 
                    alt={puja.title}
                    className="puja-image"
                    loading="lazy"
                  />
                </div>
              )}
              <div className="puja-header">
                <div className="puja-icon">{puja.icon}</div>
                <h3>{puja.title}</h3>
              </div>
              <p className="puja-description">{puja.description}</p>
              <div className="puja-benefits">
                <h4>Benefits:</h4>
                <ul>
                  {puja.benefits.map((benefit, index) => (
                    <li key={index}>{benefit}</li>
                  ))}
                </ul>
              </div>
              <button 
                className="puja-button"
                onClick={() => handlePujaBooking(puja)}
              >
                Book Now
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pujas;
