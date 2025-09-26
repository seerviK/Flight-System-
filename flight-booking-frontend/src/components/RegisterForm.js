import React, { useState } from 'react';
import './RegisterForm.css';

const RegisterForm = ({ onRegister, onLoginClick, onClose }) => {
  const [formData, setFormData] = useState({
    userName: '',
    userEmail: '',
    userMobileNumber: '',
    userPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validateField = (name, value) => {
    switch (name) {
      case 'userName':
        if (!value.trim()) return 'Full name is required';
        if (value.trim().length < 2) return 'Name must be at least 2 characters';
        if (value.trim().length > 100) return 'Name must not exceed 100 characters';
        if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'Name can only contain letters and spaces';
        return '';
        
      case 'userEmail':
        if (!value.trim()) return 'Email is required';
        if (value.length > 150) return 'Email must not exceed 150 characters';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address';
        return '';
        
      case 'userMobileNumber':
        if (!value.trim()) return 'Mobile number is required';
        if (!/^\d{10,15}$/.test(value.replace(/\s+/g, ''))) return 'Mobile number must be 10-15 digits';
        return '';
        
      case 'userPassword':
        if (!value) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        if (value.length > 255) return 'Password must not exceed 255 characters';
        return '';
        
      case 'confirmPassword':
        if (!value) return 'Password confirmation is required';
        if (value !== formData.userPassword) return 'Passwords do not match';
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
    
    // Special case: validate confirmPassword when userPassword changes
    if (name === 'userPassword' && formData.confirmPassword) {
      const confirmError = validateField('confirmPassword', formData.confirmPassword);
      setFieldErrors(prev => ({
        ...prev,
        confirmPassword: confirmError
      }));
    }
    
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const validateForm = () => {
    // Validate name
    if (!formData.userName.trim()) {
      return 'Please enter your full name';
    }
    if (formData.userName.trim().length < 2) {
      return 'Name must be at least 2 characters long';
    }
    if (formData.userName.trim().length > 100) {
      return 'Name must not exceed 100 characters';
    }
    if (!/^[a-zA-Z\s]+$/.test(formData.userName.trim())) {
      return 'Name can only contain letters and spaces';
    }
    
    // Validate email
    if (!formData.userEmail.trim()) {
      return 'Please enter your email address';
    }
    if (formData.userEmail.length > 150) {
      return 'Email must not exceed 150 characters';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.userEmail)) {
      return 'Please enter a valid email address';
    }
    
    // Validate mobile number
    if (!formData.userMobileNumber.trim()) {
      return 'Please enter your mobile number';
    }
    if (!/^\d{10,15}$/.test(formData.userMobileNumber.replace(/\s+/g, ''))) {
      return 'Mobile number must be 10-15 digits';
    }
    
    // Validate password
    if (!formData.userPassword) {
      return 'Please enter a password';
    }
    if (formData.userPassword.length < 6) {
      return 'Password must be at least 6 characters long';
    }
    if (formData.userPassword.length > 255) {
      return 'Password must not exceed 255 characters';
    }
    
    // Validate password confirmation
    if (!formData.confirmPassword) {
      return 'Please confirm your password';
    }
    if (formData.userPassword !== formData.confirmPassword) {
      return 'Passwords do not match';
    }
    
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registrationData } = formData;
      
      const response = await fetch('http://localhost:8080/api/users/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Registration successful! You can now sign in.');
        // Clear form
        setFormData({
          userName: '',
          userEmail: '',
          userMobileNumber: '',
          userPassword: '',
          confirmPassword: ''
        });
        
        // Auto redirect to login after 2 seconds
        setTimeout(() => {
          onLoginClick();
        }, 2000);
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('Network error. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-overlay">
      <div className="register-modal">
        <button className="close-button" onClick={onClose}>
          ❌
        </button>
        
        <div className="register-header">
          <h2>🌟 Join Flight Booking!</h2>
          <p>Create your account and start exploring</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}
          
          {success && (
            <div className="success-message">
              ✅ {success}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="userName">👤 Full Name</label>
            <input
              type="text"
              id="userName"
              name="userName"
              value={formData.userName}
              onChange={handleInputChange}
              placeholder="Enter your full name"
              className={fieldErrors.userName ? 'error' : ''}
              required
            />
            {fieldErrors.userName && (
              <div className="field-error">⚠️ {fieldErrors.userName}</div>
            )}
          </div>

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
            <label htmlFor="userMobileNumber">📱 Mobile Number</label>
            <input
              type="tel"
              id="userMobileNumber"
              name="userMobileNumber"
              value={formData.userMobileNumber}
              onChange={handleInputChange}
              placeholder="Enter your mobile number"
              className={fieldErrors.userMobileNumber ? 'error' : ''}
              required
            />
            {fieldErrors.userMobileNumber && (
              <div className="field-error">⚠️ {fieldErrors.userMobileNumber}</div>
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
              placeholder="Create a password (min. 6 characters)"
              className={fieldErrors.userPassword ? 'error' : ''}
              required
            />
            {fieldErrors.userPassword && (
              <div className="field-error">⚠️ {fieldErrors.userPassword}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">🔐 Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Confirm your password"
              className={fieldErrors.confirmPassword ? 'error' : ''}
              required
            />
            {fieldErrors.confirmPassword && (
              <div className="field-error">⚠️ {fieldErrors.confirmPassword}</div>
            )}
          </div>

          <button 
            type="submit" 
            className="register-submit-btn"
            disabled={loading}
          >
            {loading ? '🔄 Creating Account...' : '🚀 Register Now'}
          </button>

          <div className="register-divider">
            <span>Already have an account?</span>
          </div>

          <button
            type="button"
            className="login-redirect-btn"
            onClick={onLoginClick}
          >
            🔑 Sign In Instead
          </button>
        </form>

        <div className="register-footer">
          <p>By registering, you agree to our <a href="#" className="terms-link">Terms of Service</a> and <a href="#" className="terms-link">Privacy Policy</a></p>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;