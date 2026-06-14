import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import '../styles/Checkout.css';

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.address) {
      alert('Please fill in all required fields');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert('Please enter a valid email address');
      return false;
    }
    
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      alert('Please enter a valid 10-digit phone number');
      return false;
    }
    
    return true;
  };

  const initiateRazorpayPayment = async () => {
    if (!validateForm()) return;

    setIsProcessing(true);
    const totalAmount = getCartTotal();

    try {
      // 1. Ask our backend to create a Razorpay order
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: totalAmount })
      });

      if (!orderRes.ok) {
        throw new Error('Could not create order');
      }

      const order = await orderRes.json();

      // 2. Open Razorpay checkout with the server-created order
      const options = {
        key: order.keyId, // public key id from the server
        amount: order.amount, // in paise, from the server
        currency: order.currency,
        order_id: order.orderId,
        name: 'Sri Spiritual Shop',
        description: 'Purchase of spiritual products and services',
        image: '/om-icon.svg',
        handler: function (response) {
          verifyPayment(response);
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },
        notes: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode
        },
        theme: {
          color: '#8B4513'
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
      alert('Sorry, we could not start the payment. Please try again.');
    }
  };

  const verifyPayment = async (response) => {
    try {
      // 3. Verify the signature on our backend before trusting the payment
      const verifyRes = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature
        })
      });

      const result = await verifyRes.json();
      setIsProcessing(false);

      if (!verifyRes.ok || !result.verified) {
        alert('⚠️ Payment could not be verified. If money was deducted, please contact us.');
        return;
      }

      handlePaymentSuccess(response);
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
      alert('⚠️ Payment verification failed. If money was deducted, please contact us.');
    }
  };

  const handlePaymentSuccess = (response) => {
    // Store order details
    const orderDetails = {
      razorpay_payment_id: response.razorpay_payment_id,
      razorpay_order_id: response.razorpay_order_id,
      items: cartItems,
      total: getCartTotal(),
      customerInfo: formData,
      timestamp: new Date().toISOString()
    };

    console.log('Order placed successfully:', orderDetails);

    // Clear cart
    clearCart();

    // Show success message
    alert(`🎉 Payment Successful!\n\nPayment ID: ${response.razorpay_payment_id}\n\nThank you for your order! You will receive a confirmation email shortly.`);

    // Redirect to home
    setTimeout(() => {
      window.location.href = '/';
    }, 3000);
  };

  const handleCOD = () => {
    if (!validateForm()) return;
    
    setIsProcessing(true);
    
    // Simulate COD order placement
    setTimeout(() => {
      const orderDetails = {
        payment_method: 'Cash on Delivery',
        items: cartItems,
        total: getCartTotal(),
        customerInfo: formData,
        timestamp: new Date().toISOString()
      };

      console.log('COD Order placed:', orderDetails);
      
      clearCart();
      setIsProcessing(false);
      
      alert('🎉 Order Placed Successfully!\n\nYour order will be delivered with Cash on Delivery payment option.\n\nThank you for choosing Sri Spiritual Shop!');
      
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    }, 1500);
  };

  if (cartItems.length === 0) {
    return (
      <section id="checkout" className="checkout-section">
        <div className="container">
          <div className="checkout-empty">
            <h2>🛒 Your cart is empty</h2>
            <p>Add some items to your cart before checking out</p>
            <a href="#products" className="back-to-shop-btn">Continue Shopping</a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="checkout" className="checkout-section">
      <div className="container">
        <div className="checkout-header">
          <h2 className="section-title">Checkout</h2>
          <a href="/" className="back-to-shop-link">← Back to Shop</a>
        </div>
        
        <div className="checkout-grid">
          {/* Billing Details */}
          <div className="checkout-form">
            <h3>Billing Details</h3>
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="10-digit mobile number"
                  required
                />
              </div>

              <div className="form-group">
                <label>Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows="3"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleInputChange}
                  maxLength="6"
                />
              </div>
            </form>
          </div>

          {/* Order Summary */}
          <div className="order-summary">
            <h3>Order Summary</h3>
            
            <div className="summary-items">
              {cartItems.map((item) => (
                <div key={`${item.type}-${item.id}`} className="summary-item">
                  <div className="summary-item-info">
                    <span className="summary-item-name">{item.name}</span>
                    <span className="summary-item-qty">× {item.quantity}</span>
                  </div>
                  <span className="summary-item-price">{item.priceRange}</span>
                </div>
              ))}
            </div>

            <div className="summary-totals">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{getCartTotal().toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="summary-row summary-total">
                <span>Total</span>
                <span>₹{getCartTotal().toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="payment-methods">
              <button
                className="payment-btn razorpay-btn"
                onClick={initiateRazorpayPayment}
                disabled={isProcessing}
              >
                {isProcessing ? 'Processing...' : '💳 Pay Online (Razorpay)'}
              </button>
              
              <button
                className="payment-btn cod-btn"
                onClick={handleCOD}
                disabled={isProcessing}
              >
                💵 Cash on Delivery
              </button>
            </div>

            <p className="payment-note">
              💡 Test Mode: Use Razorpay test cards for online payment
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Checkout;
