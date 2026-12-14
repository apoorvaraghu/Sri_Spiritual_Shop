import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import '../styles/Header.css';

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [authMode, setAuthMode] = useState(null); // 'login' | 'signup' | null
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);

      // Update active section based on scroll position
      const sections = ['home', 'products', 'pujas', 'about', 'contact'];
      const current = sections.find(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 100 && rect.bottom >= 100;
        }
        return false;
      });
      if (current) setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <nav className="navbar">
        <div className="container">
          <div className="logo">
            <h1>🕉️ Sri Spiritual Shop</h1>
          </div>
          <ul className="nav-menu">
            <li>
              <a 
                href="#home" 
                className={activeSection === 'home' ? 'active' : ''}
                onClick={(e) => scrollToSection(e, 'home')}
              >
                Home
              </a>
            </li>
            <li>
              <a 
                href="#products" 
                className={activeSection === 'products' ? 'active' : ''}
                onClick={(e) => scrollToSection(e, 'products')}
              >
                Products
              </a>
            </li>
            <li>
              <a 
                href="#pujas" 
                className={activeSection === 'pujas' ? 'active' : ''}
                onClick={(e) => scrollToSection(e, 'pujas')}
              >
                Puja Services
              </a>
            </li>
            <li>
              <a 
                href="#about" 
                className={activeSection === 'about' ? 'active' : ''}
                onClick={(e) => scrollToSection(e, 'about')}
              >
                About
              </a>
            </li>
            <li>
              <a 
                href="#contact" 
                className={activeSection === 'contact' ? 'active' : ''}
                onClick={(e) => scrollToSection(e, 'contact')}
              >
                Contact
              </a>
            </li>
          </ul>

          <div className="auth-area">
            {isAuthenticated ? (
              <div className="user-menu">
                <button
                  className="user-trigger"
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  <span className="user-avatar">
                    {(user.name || user.email).charAt(0).toUpperCase()}
                  </span>
                  <span className="user-name">{user.name || user.email.split('@')[0]}</span>
                </button>
                {menuOpen && (
                  <div className="user-dropdown" onMouseLeave={() => setMenuOpen(false)}>
                    <div className="user-dropdown-email">{user.email}</div>
                    <button
                      className="user-dropdown-item"
                      onClick={() => { setMenuOpen(false); logout(); }}
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button className="auth-link" onClick={() => setAuthMode('login')}>
                  Login
                </button>
                <button className="auth-btn" onClick={() => setAuthMode('signup')}>
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {authMode && (
        <AuthModal initialMode={authMode} onClose={() => setAuthMode(null)} />
      )}
    </header>
  );
};

export default Header;
