import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import '../styles/Products.css';

const Products = () => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  // Crystal Bracelets with real images and pricing
  const crystalBracelets = [
    {
      id: 1,
      name: 'Clear Quartz Bracelet',
      description: 'Master healer, amplifies energy and thought. Enhances clarity and spiritual awareness.',
      image: '/images/crystals/Clear Quartz.png',
      priceRange: '₹499 - ₹1,299',
      benefits: ['Master Healer', 'Amplifies Energy', 'Mental Clarity']
    },
    {
      id: 2,
      name: 'Amethyst Bracelet',
      description: 'Promotes calmness, clarity, and spiritual growth. Excellent for meditation and stress relief.',
      image: '/images/crystals/Amethyst.png',
      priceRange: '₹699 - ₹1,899',
      benefits: ['Stress Relief', 'Spiritual Growth', 'Better Sleep']
    },
    {
      id: 3,
      name: 'Rose Quartz Bracelet',
      description: 'Stone of unconditional love. Opens the heart chakra and promotes self-love and compassion.',
      image: '/images/crystals/Rose Quartz.png',
      priceRange: '₹599 - ₹1,499',
      benefits: ['Love & Compassion', 'Emotional Healing', 'Heart Chakra']
    },
    {
      id: 4,
      name: 'Citrine Bracelet',
      description: 'Merchant\'s stone. Attracts wealth, prosperity, and success. Brings joy and positive energy.',
      image: '/images/crystals/Citrine.png',
      priceRange: '₹799 - ₹2,199',
      benefits: ['Wealth & Prosperity', 'Success', 'Positive Energy']
    },
    {
      id: 5,
      name: 'Lapis Lazuli Bracelet',
      description: 'Stone of wisdom and truth. Enhances intellectual ability and stimulates desire for knowledge.',
      image: '/images/crystals/Lapis Lazuli.png',
      priceRange: '₹899 - ₹2,499',
      benefits: ['Wisdom', 'Truth', 'Communication']
    },
    {
      id: 6,
      name: 'Carnelian Bracelet',
      description: 'Stone of motivation and courage. Boosts confidence, creativity, and vitality.',
      image: '/images/crystals/Carnelian.png',
      priceRange: '₹649 - ₹1,599',
      benefits: ['Motivation', 'Creativity', 'Vitality']
    },
    {
      id: 7,
      name: 'Red Jasper Bracelet',
      description: 'Stone of endurance and strength. Provides grounding energy and emotional stability.',
      image: '/images/crystals/Red Jasper.png',
      priceRange: '₹549 - ₹1,399',
      benefits: ['Strength', 'Endurance', 'Grounding']
    },
    {
      id: 8,
      name: 'Howlite Bracelet',
      description: 'Stone of calmness and patience. Reduces stress, anxiety, and promotes peaceful sleep.',
      image: '/images/crystals/Howlite.png',
      priceRange: '₹499 - ₹1,199',
      benefits: ['Calming', 'Patience', 'Better Sleep']
    },
    {
      id: 9,
      name: 'Selenite Bracelet',
      description: 'Stone of purity and clarity. Cleanses energy, promotes peace, and enhances spiritual connection.',
      image: '/images/crystals/Selenite.png',
      priceRange: '₹699 - ₹1,799',
      benefits: ['Cleansing', 'Peace', 'Spiritual Growth']
    },
    {
      id: 10,
      name: 'Pyrite Bracelet',
      description: 'Stone of abundance and willpower. Attracts wealth, shields from negative energy.',
      image: '/images/crystals/Pyrite.png',
      priceRange: '₹749 - ₹1,899',
      benefits: ['Abundance', 'Protection', 'Willpower']
    },
    {
      id: 11,
      name: 'Moonstone Bracelet',
      description: 'Stone of new beginnings and intuition. Enhances emotional balance and feminine energy.',
      image: '/images/crystals/Moonstone.png',
      priceRange: '₹799 - ₹2,099',
      benefits: ['Intuition', 'Emotional Balance', 'New Beginnings']
    },
    {
      id: 12,
      name: 'Labradorite Bracelet',
      description: 'Stone of transformation and magic. Awakens psychic abilities and protects the aura.',
      image: '/images/crystals/Labradorite.png',
      priceRange: '₹899 - ₹2,299',
      benefits: ['Transformation', 'Psychic Protection', 'Inner Magic']
    }
  ];

  // Other product categories
  const otherProducts = [
    {
      id: 10,
      icon: '🔯',
      title: 'Sacred Yantras',
      description: 'Powerful geometric designs representing divine energies. Handcrafted with precision following ancient Vedic traditions.',
      items: [
        'Sri Yantra',
        'Kuber Yantra',
        'Navagraha Yantra',
        'Mahamrityunjaya Yantra',
        'Durga Yantra',
        'Custom Yantras'
      ],
      priceRange: '₹399 - ₹4,999'
    },
    {
      id: 11,
      icon: '📿',
      title: 'Authentic Rudrakshas',
      description: 'Genuine Rudrakshas from Nepal and India, tested for authenticity. Sacred beads blessed by Lord Shiva for spiritual growth.',
      items: [
        '1 Mukhi to 21 Mukhi',
        'Rudraksha Malas',
        'Rudraksha Bracelets',
        'Gauri Shankar Rudraksha',
        'Ganesh Rudraksha',
        'Lab Certified'
      ],
      priceRange: '₹299 - ₹25,000'
    }
  ];

  const handleProductClick = (productName) => {
    alert(`You're interested in ${productName}! Please contact us for more details and pricing.`);
  };

  const handleQuickView = (crystalId) => {
    navigate(`/product/${crystalId}`);
  };

  const handleAddToCart = (crystal) => {
    addToCart({
      id: crystal.id,
      name: crystal.name,
      priceRange: crystal.priceRange,
      image: crystal.image,
      type: 'crystal'
    });
  };

  return (
    <section id="products" className="products-section">
      <div className="container">
        <h2 className="section-title">Our Sacred Products</h2>
        <p className="section-subtitle">Carefully curated spiritual items for your well-being and prosperity</p>
        
        {/* Crystal Bracelets Section */}
        <div className="crystal-section">
          <h3 className="subsection-title">💎 Healing Crystal Bracelets</h3>
          <p className="subsection-description">
            Authentic crystal bracelets handcrafted with natural gemstones. Each bracelet is cleansed and energized before shipping.
          </p>
          <div className="crystal-grid">
            {crystalBracelets.map((crystal) => (
              <div key={crystal.id} className="crystal-card">
                <div className="crystal-image-wrapper">
                  <img 
                    src={crystal.image} 
                    alt={crystal.name}
                    className="crystal-image"
                    loading="lazy"
                  />
                  <div className="crystal-overlay">
                    <button 
                      className="quick-view-btn"
                      onClick={() => handleQuickView(crystal.id)}
                    >
                      Quick View
                    </button>
                  </div>
                </div>
                <div className="crystal-info">
                  <h4 className="crystal-name">{crystal.name}</h4>
                  <p className="crystal-price">{crystal.priceRange}</p>
                  <p className="crystal-description">{crystal.description}</p>
                  <div className="crystal-benefits">
                    {crystal.benefits.map((benefit, index) => (
                      <span key={index} className="benefit-tag">{benefit}</span>
                    ))}
                  </div>
                  <button 
                    className="add-to-cart-btn"
                    onClick={() => handleAddToCart(crystal)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Other Products Section */}
        <div className="other-products-section">
          <h3 className="subsection-title">Other Sacred Items</h3>
          <div className="products-grid">
            {otherProducts.map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-icon">{product.icon}</div>
                <h3>{product.title}</h3>
                <p className="product-price-range">{product.priceRange}</p>
                <p>{product.description}</p>
                <ul className="product-list">
                  {product.items.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
                <button 
                  className="product-button"
                  onClick={() => handleProductClick(product.title)}
                >
                  View Collection
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Products;
