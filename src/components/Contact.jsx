import React, { useState } from 'react';
import '../styles/Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    interest: '',
    message: ''
  });

  const contactInfo = [
    {
      id: 1,
      icon: '📞',
      title: 'Phone',
      content: '+91 XXXXX XXXXX'
    },
    {
      id: 2,
      icon: '📧',
      title: 'Email',
      content: 'srispiritualshop@gmail.com'
    },
    {
      id: 3,
      icon: '📍',
      title: 'Address',
      content: 'Your Address Here\nCity, State - PIN'
    },
    {
      id: 4,
      icon: '🕐',
      title: 'Business Hours',
      content: 'Monday - Saturday: 9:00 AM - 7:00 PM\nSunday: 10:00 AM - 5:00 PM'
    }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.phone || !formData.interest || !formData.message) {
      alert('Please fill in all fields');
      return;
    }

    alert(`Thank you ${formData.name}! We have received your inquiry about ${formData.interest}. We will contact you soon at ${formData.email} or ${formData.phone}.`);
    
    // Reset form
    setFormData({
      name: '',
      email: '',
      phone: '',
      interest: '',
      message: ''
    });
  };

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <h2 className="section-title">Contact Us</h2>
        <p className="section-subtitle">We're here to assist you on your spiritual journey</p>
        
        <div className="contact-content">
          <div className="contact-info">
            {contactInfo.map((info) => (
              <div key={info.id} className="contact-item">
                <div className="contact-icon">{info.icon}</div>
                <div>
                  <h4>{info.title}</h4>
                  <p style={{ whiteSpace: 'pre-line' }}>{info.content}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="contact-form">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <input
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <input
                  type="email"
                  name="email"
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <select
                  name="interest"
                  value={formData.interest}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Interest</option>
                  <option value="Healing Crystals">Healing Crystals</option>
                  <option value="Sacred Yantras">Sacred Yantras</option>
                  <option value="Rudrakshas">Rudrakshas</option>
                  <option value="Rudrabhishekam">Rudrabhishekam</option>
                  <option value="Navagraha Puja">Navagraha Puja</option>
                  <option value="Other Services">Other Services</option>
                </select>
              </div>
              <div className="form-group">
                <textarea
                  name="message"
                  placeholder="Your Message"
                  rows="4"
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>
              <button type="submit" className="submit-button">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
