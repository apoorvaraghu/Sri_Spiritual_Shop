import React from 'react';
import '../styles/About.css';

const About = () => {
  const features = [
    {
      id: 1,
      icon: '✓',
      title: '100% Authentic',
      description: 'All products are genuine and verified'
    },
    {
      id: 2,
      icon: '✓',
      title: 'Energized & Blessed',
      description: 'Each item is spiritually activated'
    },
    {
      id: 3,
      icon: '✓',
      title: 'Expert Guidance',
      description: 'Consultation available for selection'
    },
    {
      id: 4,
      icon: '✓',
      title: 'Traditional Methods',
      description: 'Following ancient Vedic traditions'
    }
  ];

  return (
    <section id="about" className="about-section">
      <div className="container">
        <h2 className="section-title">About Sri Spiritual Shop</h2>
        <div className="about-content">
          <div className="about-text">
            <p>
              Welcome to Sri Spiritual Shop, your trusted source for authentic spiritual products and traditional puja services. 
              We are dedicated to helping individuals on their spiritual journey by providing genuine, high-quality items that 
              resonate with positive energy and divine blessings.
            </p>
            <p>
              Our collection of crystals, yantras, and rudrakshas is carefully sourced and verified for authenticity. 
              Each product is energized and blessed before reaching you. We believe in the transformative power of these 
              sacred items and their ability to bring positive changes in life.
            </p>
            <p>
              Our puja services are conducted by experienced and learned priests who follow traditional Vedic procedures 
              with utmost devotion and precision. Whether it's a Rudrabhishekam, Navagraha Puja, or any other ceremony, 
              we ensure that every ritual is performed with proper mantras, mudras, and ceremonial offerings.
            </p>
          </div>
          <div className="features-grid">
            {features.map((feature) => (
              <div key={feature.id} className="feature-box">
                <div className="feature-icon">{feature.icon}</div>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
