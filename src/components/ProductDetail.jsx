import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getProductById, getRelatedForms, toCartItem } from '../data/products';
import '../styles/ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  // The catalogue is static, so the lookup is synchronous — no loading state.
  const product = getProductById(id);
  const [chosen, setChosen] = useState(null);
  const option = product?.options && (chosen ?? product.options[0]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const handleAddToCart = () => {
    const item = toCartItem(product, option);
    addToCart(item);
    alert(`${item.name} added to cart!`);
  };

  const handleEnquire = () => {
    alert(`You're interested in ${product.name}! Email us at srispiritualshop@gmail.com for details and pricing.`);
  };

  if (!product) {
    return (
      <section className="product-detail-section">
        <div className="container">
          <button className="back-button" onClick={() => navigate('/')}>
            ← Back to Products
          </button>
          <div className="product-not-found">
            <h1>We couldn&apos;t find that product</h1>
            <p>
              The item you&apos;re looking for may have been renamed or is no longer
              listed. Browse the full collection to find what you need.
            </p>
            <button className="add-to-cart-btn-large" onClick={() => navigate('/')}>
              View All Crystals
            </button>
          </div>
        </div>
      </section>
    );
  }

  const otherForms = getRelatedForms(product);

  return (
    <section className="product-detail-section">
      <div className="container">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Back to Products
        </button>

        <div className="product-detail-grid">
          <div className="product-image-section">
            <img src={product.image} alt={product.name} className="product-detail-image" />
          </div>

          <div className="product-info-section">
            <p className="product-detail-eyebrow">{product.formLabel}</p>
            <h1 className="product-detail-title">{product.name}</h1>
            <p className="product-detail-price">
              {product.priceRange}
              {product.priceNote && <span className="price-note"> {product.priceNote}</span>}
            </p>

            <p className="product-short-description">{product.description}</p>
            <p className="product-form-summary">{product.formSummary}</p>

            <div className="product-benefits-tags">
              {product.tags.map((tag) => (
                <span key={tag} className="benefit-tag-large">{tag}</span>
              ))}
            </div>

            {product.options && product.canBuy && (
              <select
                className="option-select"
                aria-label="Jewellery type"
                value={option}
                onChange={(e) => setChosen(e.target.value)}
              >
                {product.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            )}

            <button
              className="add-to-cart-btn-large"
              onClick={product.canBuy ? handleAddToCart : handleEnquire}
            >
              {product.canBuy ? '🛒 Add to Cart' : '✉️ Enquire'}
            </button>

            <div className="product-meta">
              <div className="meta-item">
                <strong>Chakra:</strong> {product.chakra}
              </div>
              <div className="meta-item">
                <strong>Origin:</strong> {product.origin}
              </div>
              {product.zodiac && (
                <div className="meta-item">
                  <strong>Zodiac:</strong> {product.zodiac}
                </div>
              )}
              {product.element && (
                <div className="meta-item">
                  <strong>Element:</strong> {product.element}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="product-detailed-info">
          {product.detailedDescription && (
            <div className="info-section">
              <h2>About This Crystal</h2>
              <p>{product.detailedDescription}</p>
            </div>
          )}

          <div className="info-section">
            <h2>Benefits</h2>
            <ul className="properties-list">
              {product.benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
          </div>

          <div className="info-section">
            <h2>How to Use</h2>
            <ul className="properties-list">
              {product.howToUse.map((use, index) => (
                <li key={index}>{use}</li>
              ))}
            </ul>
          </div>
        </div>

        {otherForms.length > 0 && (
          <div className="other-forms-section">
            <h2>Also available as</h2>
            <div className="other-forms-grid">
              {otherForms.map((alt) => (
                <button
                  key={alt.id}
                  className="other-form-card"
                  onClick={() => navigate(`/product/${alt.id}`)}
                >
                  <img src={alt.image} alt={alt.name} loading="lazy" />
                  <span className="other-form-label">{alt.formLabel}</span>
                  <span className="other-form-price">{alt.priceRange}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductDetail;
