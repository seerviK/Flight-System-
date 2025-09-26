import React, { useState } from 'react';
import './LoginForm.css';

const LoginForm = ({ onLogin, onRegisterClick, onClose }) => {
  const [formData, setFormData] = useState({
    userEmail: '',
    userPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validateField = (name, value) => {
    switch (name) {
      case 'userEmail':
        if (!value.trim()) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address';
        return '';
      case 'userPassword':
        if (!value) return 'Password is required';
        return '';
      default:
        return '';
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Real-time validation
    const fieldError = validateField(name, value);
    setFieldErrors(prev => ({
      ...prev,
      [name]: fieldError
    }));
    
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8080/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        // Call the parent's onLogin function with user data
        // (UserContext login function will handle localStorage storage)
        onLogin(data.user);
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Network error. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-overlay">
      <div className="login-modal">
        <button className="close-button" onClick={onClose}>
          ❌
        </button>
        
        <div className="login-header">
          <h2>✈️ Welcome Back!</h2>
          <p>Sign in to your Flight Booking account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="userEmail">📧 Email Address</label>
            <input
              type="email"
              id="userEmail"
              name="userEmail"
              value={formData.userEmail}
              onChange={handleInputChange}
              placeholder="Enter your email"
              className={fieldErrors.userEmail ? 'error' : ''}
              required
            />
            {fieldErrors.userEmail && (
              <div className="field-error">⚠️ {fieldErrors.userEmail}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="userPassword">🔒 Password</label>
            <input
              type="password"
              id="userPassword"
              name="userPassword"
              value={formData.userPassword}
              onChange={handleInputChange}
              placeholder="Enter your password"
              className={fieldErrors.userPassword ? 'error' : ''}
              required
            />
            {fieldErrors.userPassword && (
              <div className="field-error">⚠️ {fieldErrors.userPassword}</div>
            )}
          </div>

          <button 
            type="submit" 
            className="login-submit-btn"
            disabled={loading}
          >
            {loading ? '🔄 Signing In...' : '🚀 Sign In'}
          </button>

          <div className="login-divider">
            <span>or</span>
          </div>

          <button
            type="button"
            className="register-redirect-btn"
            onClick={onRegisterClick}
          >
            👤 New User? Register Now
          </button>
        </form>

        <div className="login-footer">
          <p>Forgot your password? <a href="#" className="forgot-link">Reset it here</a></p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;