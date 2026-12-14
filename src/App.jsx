import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Hero from './components/Hero';
import Products from './components/Products';
import Pujas from './components/Pujas';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import ProductDetail from './components/ProductDetail';
import './styles/App.css';

function AppContent() {
  const location = useLocation();
  const isCheckoutPage = location.pathname === '/checkout';
  const isProductDetailPage = location.pathname.startsWith('/product/');

  return (
    <div className="App">
      <Header />
      {!isCheckoutPage && !isProductDetailPage && <Cart />}
      <main>
        <Routes>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/" element={
            <>
              <Hero />
              <Products />
              <Pujas />
              <About />
              <Contact />
            </>
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AppContent />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
