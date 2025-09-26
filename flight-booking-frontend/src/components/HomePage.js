import React from 'react';
import './HomePage.css';

const HomePage = ({ onLoginClick }) => {
  return (
    <div className="home-page">
      {/* Navigation Header */}
      <header className="home-header">
        <div className="nav-container">
          <div className="logo">
            <span className="logo-icon">✈️</span>
            <span className="logo-text">Flight Booking</span>
          </div>
          <nav className="nav-menu">
            <button className="nav-link">Home</button>
            <button className="nav-link">About</button>
            <button className="nav-link">Contact</button>
            <button className="login-btn" onClick={onLoginClick}>
              👤 Login
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="floating-elements">
            <div className="floating-cloud cloud-1">☁️</div>
            <div className="floating-cloud cloud-2">☁️</div>
            <div className="floating-cloud cloud-3">☁️</div>
            <div className="floating-plane">✈️</div>
          </div>
        </div>
        
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="title-line-1">Discover Your Next</span>
            <span className="title-line-2 gradient-text">Adventure</span>
          </h1>
          
          <p className="hero-subtitle">
            Book flights to anywhere in the world with ease. 
            Experience premium service, competitive prices, and seamless travel planning.
          </p>
          
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">1M+</span>
              <span className="stat-label">Happy Travelers</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">500+</span>
              <span className="stat-label">Destinations</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Support</span>
            </div>
          </div>
          
          <div className="hero-cta">
            <button className="cta-button primary" onClick={onLoginClick}>
              🚀 Start Your Journey
            </button>
            <button className="cta-button secondary">
              📖 Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-container">
          <h2 className="section-title">Why Choose Flight Booking?</h2>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3 className="feature-title">Best Prices</h3>
              <p className="feature-description">
                Compare millions of flights and find the best deals. 
                We guarantee competitive prices for all destinations.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3 className="feature-title">Instant Booking</h3>
              <p className="feature-description">
                Book your flight in seconds with our streamlined process. 
                No hidden fees, no surprises.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3 className="feature-title">Secure & Safe</h3>
              <p className="feature-description">
                Your data is protected with bank-level security. 
                Travel with confidence and peace of mind.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🌍</div>
              <h3 className="feature-title">Global Coverage</h3>
              <p className="feature-description">
                Access flights to over 500 destinations worldwide. 
                Your next adventure is just a click away.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <h2 className="cta-title">Ready to Take Off?</h2>
          <p className="cta-subtitle">
            Join millions of satisfied customers and start your journey today
          </p>
          <button className="cta-final-button" onClick={onLoginClick}>
            ✈️ Book Your Flight Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-container">
          <div className="footer-content">
            <div className="footer-section">
              <h4>Flight Booking</h4>
              <p>Your trusted partner for seamless travel experiences.</p>
            </div>
            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="#">About Us</a></li>
                <li><a href="#">Contact</a></li>
                <li><a href="#">Support</a></li>
                <li><a href="#">Privacy Policy</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Follow Us</h4>
              <div className="social-links">
                <a href="#" className="social-link">📘 Facebook</a>
                <a href="#" className="social-link">🐦 Twitter</a>
                <a href="#" className="social-link">📸 Instagram</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2025 Flight Booking. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;