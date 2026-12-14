import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { categories, otherProducts, toCartItem } from '../data/products';
import '../styles/Products.css';

const Products = () => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  // 'all' stacks every subsection; a form id narrows to just that one.
  const [activeCategory, setActiveCategory] = useState('bracelets');
  const [search, setSearch] = useState('');
  // Pendant/Ring choice per product id; the first option until changed.
  const [chosen, setChosen] = useState({});

  const query = search.trim().toLowerCase();
  const visibleCategories = categories
    .filter((category) => activeCategory === 'all' || category.id === activeCategory)
    .map((category) => ({
      ...category,
      products: category.products.filter((p) => p.crystalName.toLowerCase().includes(query))
    }))
    .filter((category) => category.products.length > 0);

  const scrollTo = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  // The grid may be far above the viewport when a sidebar button is pressed.
  const selectCategory = (id) => {
    setActiveCategory(id);
    document.querySelector('.catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleProductClick = (productName) => {
    alert(`You're interested in ${productName}! Email us at srispiritualshop@gmail.com for details and pricing.`);
  };

  const handleQuickView = (productId) => {
    navigate(`/product/${productId}`);
  };

  const handleAddToCart = (product) => {
    addToCart(toCartItem(product, product.options && (chosen[product.id] ?? product.options[0])));
  };

  return (
    <section id="products" className="products-section">
      <div className="container">
        <h2 className="section-title">Our Sacred Products</h2>
        <p className="section-subtitle">Carefully curated spiritual items for your well-being and prosperity</p>

        <div className="catalogue">
        {/* Vertical bar: crystal categories, then the other ranges */}
        <aside className="catalogue-sidebar">
        <nav className="category-nav" aria-label="Product categories">
          <button
            className={`category-pill ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => selectCategory('all')}
            aria-pressed={activeCategory === 'all'}
          >
            <span className="category-pill-icon">✨</span>
            All Crystals
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              className={`category-pill ${activeCategory === category.id ? 'active' : ''}`}
              onClick={() => selectCategory(category.id)}
              aria-pressed={activeCategory === category.id}
            >
              <span className="category-pill-icon">{category.icon}</span>
              {category.label}
              <span className="category-pill-count">{category.products.length}</span>
            </button>
          ))}
          {otherProducts.map((product) => (
            <button
              key={product.id}
              className="category-pill"
              onClick={() => scrollTo(`other-${product.id}`)}
            >
              <span className="category-pill-icon">{product.icon}</span>
              {product.title}
            </button>
          ))}
        </nav>
        </aside>

        <div className="catalogue-content">

        <input
          type="search"
          className="crystal-search"
          placeholder="Search crystals…"
          aria-label="Search crystals by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {visibleCategories.length === 0 && (
          <p className="subsection-description">No crystals match “{search}” in this category.</p>
        )}

        {/* Crystal subsections, one per form */}
        {visibleCategories.map((category) => (
          <div key={category.id} id={category.id} className="crystal-section">
            <h3 className="subsection-title">
              {category.icon} {category.heading}
            </h3>
            <p className="subsection-description">{category.blurb}</p>
            <div className="crystal-grid">
              {category.products.map((product) => (
                <div key={product.id} className="crystal-card">
                  <div className="crystal-image-wrapper">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="crystal-image"
                      loading="lazy"
                    />
                    <span className="crystal-form-badge">{category.label}</span>
                    <div className="crystal-overlay">
                      <button
                        className="quick-view-btn"
                        onClick={() => handleQuickView(product.id)}
                      >
                        Quick View
                      </button>
                    </div>
                  </div>
                  <div className="crystal-info">
                    <h4 className="crystal-name">{product.name}</h4>
                    <p className="crystal-price">
                      {product.priceRange}
                      {product.priceNote && <span className="price-note"> {product.priceNote}</span>}
                    </p>
                    <p className="crystal-description">{product.description}</p>
                    <div className="crystal-benefits">
                      {product.tags.map((tag) => (
                        <span key={tag} className="benefit-tag">{tag}</span>
                      ))}
                    </div>
                    {product.options && product.canBuy && (
                      <select
                        className="option-select"
                        aria-label={`${product.name} type`}
                        value={chosen[product.id] ?? product.options[0]}
                        onChange={(e) => setChosen({ ...chosen, [product.id]: e.target.value })}
                      >
                        {product.options.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    )}
                    <button
                      className="add-to-cart-btn"
                      onClick={() =>
                        product.canBuy ? handleAddToCart(product) : handleProductClick(product.name)
                      }
                    >
                      {product.canBuy ? 'Add to Cart' : 'Enquire'}
                    </button>
                  </div>
                </div>
              ))}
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
              <div key={product.id} id={`other-${product.id}`} className="product-card">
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
