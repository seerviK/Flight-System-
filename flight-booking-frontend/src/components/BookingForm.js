import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from '../contexts/UserContext';

const BookingForm = ({ selectedFlight, searchParams, onSubmit, onPreview, onBack }) => {
  const { user } = useUser();
  
  const [passengers, setPassengers] = useState(() => {
    // Initialize passenger array based on number of passengers
    return Array.from({ length: searchParams.passengers }, (_, index) => ({
      firstName: '',
      lastName: '',
      age: ''
    }));
  });

  const [contactDetails, setContactDetails] = useState({
    contactEmail: '',
    contactPhone: ''
  });

  // Pre-fill contact details with user information
  useEffect(() => {
    if (user) {
      setContactDetails({
        contactEmail: user.userEmail || '',
        contactPhone: user.userMobileNumber || ''
      });
    }
  }, [user]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [passengerErrors, setPassengerErrors] = useState({});
  const [contactErrors, setContactErrors] = useState({});

  const validatePassengerField = (field, value) => {
    switch (field) {
      case 'firstName':
        if (!value.trim()) return 'First name is required';
        if (value.trim().length < 1) return 'First name must be at least 1 character';
        if (value.trim().length > 50) return 'First name must not exceed 50 characters';
        if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'First name can only contain letters and spaces';
        return '';
      case 'lastName':
        if (!value.trim()) return 'Last name is required';
        if (value.trim().length < 1) return 'Last name must be at least 1 character';
        if (value.trim().length > 50) return 'Last name must not exceed 50 characters';
        if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'Last name can only contain letters and spaces';
        return '';
      case 'age':
        if (!value) return 'Age is required';
        const ageNum = parseInt(value);
        if (isNaN(ageNum) || ageNum < 1) return 'Age must be at least 1';
        if (ageNum > 120) return 'Age must not exceed 120';
        return '';
      default:
        return '';
    }
  };

  const validateContactField = (field, value) => {
    switch (field) {
      case 'contactEmail':
        if (!value.trim()) return 'Email is required';
        if (value.length > 255) return 'Email must not exceed 255 characters';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address';
        return '';
      case 'contactPhone':
        if (!value.trim()) return 'Phone number is required';
        if (value.length > 20) return 'Phone number must not exceed 20 characters';
        if (!/^[+]?[\d\s\-()]+$/.test(value)) return 'Please enter a valid phone number';
        return '';
      default:
        return '';
    }
  };

  const handlePassengerChange = (index, field, value) => {
    setPassengers(prev => prev.map((passenger, i) => 
      i === index ? { ...passenger, [field]: value } : passenger
    ));
    
    // Real-time validation for passenger fields
    const fieldError = validatePassengerField(field, value);
    setPassengerErrors(prev => ({
      ...prev,
      [`${index}_${field}`]: fieldError
    }));
    
    setError('');
  };

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactDetails(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Real-time validation for contact fields
    const fieldError = validateContactField(name, value);
    setContactErrors(prev => ({
      ...prev,
      [name]: fieldError
    }));
    
    setError('');
  };

  const validateForm = () => {
    // Validate passengers
    for (let i = 0; i < passengers.length; i++) {
      const passenger = passengers[i];
      if (!passenger.firstName.trim()) {
        return `Please enter first name for passenger ${i + 1}`;
      }
      if (!passenger.lastName.trim()) {
        return `Please enter last name for passenger ${i + 1}`;
      }
      if (!passenger.age || passenger.age < 1 || passenger.age > 120) {
        return `Please enter a valid age (1-120) for passenger ${i + 1}`;
      }
    }

    // Validate contact details
    if (!contactDetails.contactEmail.trim()) {
      return 'Please enter your email address';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactDetails.contactEmail)) {
      return 'Please enter a valid email address';
    }
    if (!contactDetails.contactPhone.trim()) {
      return 'Please enter your phone number';
    }
    if (!/^[+]?[\d\s\-()]+$/.test(contactDetails.contactPhone)) {
      return 'Please enter a valid phone number';
    }

    return null;
  };

  const handlePreview = async () => {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const bookingRequest = {
        flightId: selectedFlight.id,
        userId: user.userId, // Include user ID for authenticated booking
        passengers: passengers.map(p => ({
          firstName: p.firstName.trim(),
          lastName: p.lastName.trim(),
          age: parseInt(p.age)
        })),
        contactEmail: contactDetails.contactEmail.trim(),
        contactPhone: contactDetails.contactPhone.trim()
      };

      // Get booking preview from backend
      const response = await axios.post('http://localhost:8080/api/bookings/preview', bookingRequest);
      
      onPreview(response.data);
      onSubmit(bookingRequest);
    } catch (err) {
      console.error('Preview error:', err);
      setError(err.response?.data?.error || 'Failed to create booking preview. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const totalPrice = selectedFlight.price * passengers.length;

  return (
    <div className="booking-form">
      <div className="booking-header">
        <button className="back-button" onClick={onBack}>
          ← Back to Results
        </button>
        <h2>📝 Passenger Details</h2>
      </div>

      <div className="booking-container">
        <div className="selected-flight-summary">
          <h3>✈️ Selected Flight</h3>
          <div className="flight-summary-card">
            <div className="flight-basic-info">
              <h4>{selectedFlight.airline} {selectedFlight.flightNumber}</h4>
              <div className="route">
                <span>{selectedFlight.departureAirport.code}</span> → 
                <span>{selectedFlight.arrivalAirport.code}</span>
              </div>
            </div>
            <div className="flight-timing">
              <div>Departure: {formatTime(selectedFlight.departureTime)}</div>
              <div>Arrival: {formatTime(selectedFlight.arrivalTime)}</div>
              <div>Duration: {formatDuration(selectedFlight.duration)}</div>
            </div>
            <div className="flight-price">
              <div>Price per person: ₹{selectedFlight.price.toLocaleString()}</div>
              <div><strong>Total: ₹{totalPrice.toLocaleString()}</strong></div>
            </div>
          </div>
        </div>

        <div className="passenger-details-form">
          <h3>👥 Passenger Information</h3>
          {passengers.map((passenger, index) => (
            <div key={index} className="passenger-form">
              <h4>Passenger {index + 1}</h4>
              <div className="passenger-inputs">
                <div className="input-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    value={passenger.firstName}
                    onChange={(e) => handlePassengerChange(index, 'firstName', e.target.value)}
                    placeholder="Enter first name"
                    className={passengerErrors[`${index}_firstName`] ? 'error' : ''}
                    required
                  />
                  {passengerErrors[`${index}_firstName`] && (
                    <div className="field-error">⚠️ {passengerErrors[`${index}_firstName`]}</div>
                  )}
                </div>
                <div className="input-group">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    value={passenger.lastName}
                    onChange={(e) => handlePassengerChange(index, 'lastName', e.target.value)}
                    placeholder="Enter last name"
                    className={passengerErrors[`${index}_lastName`] ? 'error' : ''}
                    required
                  />
                  {passengerErrors[`${index}_lastName`] && (
                    <div className="field-error">⚠️ {passengerErrors[`${index}_lastName`]}</div>
                  )}
                </div>
                <div className="input-group">
                  <label>Age *</label>
                  <input
                    type="number"
                    value={passenger.age}
                    onChange={(e) => handlePassengerChange(index, 'age', e.target.value)}
                    placeholder="Age"
                    min="1"
                    max="120"
                    className={passengerErrors[`${index}_age`] ? 'error' : ''}
                    required
                  />
                  {passengerErrors[`${index}_age`] && (
                    <div className="field-error">⚠️ {passengerErrors[`${index}_age`]}</div>
                  )}
                </div>
              </div>
            </div>
          ))}

          <div className="contact-details-form">
            <h3>📞 Contact Information</h3>
            {user && (
              <div className="user-info-notice">
                ℹ️ Contact details pre-filled from your account ({user.userName})
              </div>
            )}
            <div className="contact-inputs">
              <div className="input-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="contactEmail"
                  value={contactDetails.contactEmail}
                  onChange={handleContactChange}
                  placeholder="your.email@example.com"
                  className={contactErrors.contactEmail ? 'error' : ''}
                  required
                />
                {contactErrors.contactEmail && (
                  <div className="field-error">⚠️ {contactErrors.contactEmail}</div>
                )}
                <small>Booking confirmation will be sent to this email</small>
              </div>
              <div className="input-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={contactDetails.contactPhone}
                  onChange={handleContactChange}
                  placeholder="+1-234-567-8900"
                  className={contactErrors.contactPhone ? 'error' : ''}
                  required
                />
                {contactErrors.contactPhone && (
                  <div className="field-error">⚠️ {contactErrors.contactPhone}</div>
                )}
                <small>We'll contact you on this number if needed</small>
              </div>
            </div>
          </div>

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          <div className="form-actions">
            <div className="price-summary">
              <div className="price-breakdown">
                <div>Base Price: ₹{selectedFlight.price.toLocaleString()} × {passengers.length} passenger{passengers.length > 1 ? 's' : ''}</div>
                <div className="total-price">Total Amount: ₹{totalPrice.toLocaleString()}</div>
              </div>
            </div>
            <button 
              className="preview-button"
              onClick={handlePreview}
              disabled={loading}
            >
              {loading ? '⏳ Creating Preview...' : '👀 Preview Booking'}
            </button>
          </div>

          <div className="booking-notes">
            <h4>📋 Important Notes</h4>
            <ul>
              <li>Please ensure all passenger names match their government-issued ID</li>
              <li>Ages must be accurate as per travel date</li>
              <li>You'll receive booking confirmation via email</li>
              <li>Changes to passenger details may incur additional charges</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;