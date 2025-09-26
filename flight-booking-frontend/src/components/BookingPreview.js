import React, { useState } from 'react';
import axios from 'axios';

const BookingPreview = ({ bookingPreview, onConfirm, onBack }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConfirmBooking = async () => {
    setLoading(true);
    setError('');

    try {
      // Create the actual booking
      const bookingRequest = {
        flightId: bookingPreview.flight.id,
        passengers: bookingPreview.passengers,
        contactEmail: bookingPreview.contactEmail,
        contactPhone: bookingPreview.contactPhone
      };

      const response = await axios.post('http://localhost:8080/api/bookings', bookingRequest);
      
      // Show success message with booking details
      alert(`✅ Booking Confirmed!\n\nBooking ID: ${response.data.id}\nFlight: ${bookingPreview.flight.airline} ${bookingPreview.flight.flightNumber}\nTotal Amount: ₹${bookingPreview.totalPrice.toLocaleString()}\n\nConfirmation details have been sent to ${bookingPreview.contactEmail}\n\n(Payment processing skipped as requested)`);
      
      onConfirm(response.data);
    } catch (err) {
      console.error('Booking confirmation error:', err);
      setError(err.response?.data?.error || 'Failed to confirm booking. Please try again.');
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString([], {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  if (!bookingPreview) {
    return <div>Loading booking preview...</div>;
  }

  return (
    <div className="booking-preview">
      <div className="preview-header">
        <button className="back-button" onClick={onBack}>
          ← Back to Edit Details
        </button>
        <h2>👀 Booking Preview</h2>
        <p className="preview-subtitle">Please review your booking details before confirming</p>
      </div>

      <div className="preview-container">
        <div className="preview-card">
          <div className="flight-details-section">
            <h3>✈️ Flight Details</h3>
            <div className="flight-info-detailed">
              <div className="airline-info">
                <h4>{bookingPreview.flight.airline}</h4>
                <p>Flight {bookingPreview.flight.flightNumber}</p>
              </div>
              
              <div className="route-details">
                <div className="departure-details">
                  <div className="airport-info">
                    <h5>{bookingPreview.flight.departureAirport.code}</h5>
                    <p>{bookingPreview.flight.departureAirport.name}</p>
                    <p>{bookingPreview.flight.departureAirport.city}</p>
                  </div>
                  <div className="time-info">
                    <div className="date">{formatDate(bookingPreview.flight.departureTime)}</div>
                    <div className="time">{formatTime(bookingPreview.flight.departureTime)}</div>
                  </div>
                </div>

                <div className="flight-path">
                  <div className="duration-info">
                    <span className="duration">{formatDuration(bookingPreview.flight.duration)}</span>
                    <div className="flight-line">
                      <span className="departure-dot"></span>
                      <span className="line"></span>
                      <span className="arrival-dot"></span>
                    </div>
                    <span className="direct">Direct Flight</span>
                  </div>
                </div>

                <div className="arrival-details">
                  <div className="airport-info">
                    <h5>{bookingPreview.flight.arrivalAirport.code}</h5>
                    <p>{bookingPreview.flight.arrivalAirport.name}</p>
                    <p>{bookingPreview.flight.arrivalAirport.city}</p>
                  </div>
                  <div className="time-info">
                    <div className="date">{formatDate(bookingPreview.flight.arrivalTime)}</div>
                    <div className="time">{formatTime(bookingPreview.flight.arrivalTime)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="passengers-section">
            <h3>👥 Passenger Details ({bookingPreview.numberOfPassengers})</h3>
            <div className="passengers-list">
              {bookingPreview.passengers.map((passenger, index) => (
                <div key={index} className="passenger-item">
                  <span className="passenger-number">{index + 1}</span>
                  <div className="passenger-info">
                    <strong>{passenger.firstName} {passenger.lastName}</strong>
                    <span className="age">Age: {passenger.age}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="contact-section">
            <h3>📞 Contact Information</h3>
            <div className="contact-info">
              <div className="contact-item">
                <span className="label">Email:</span>
                <span className="value">{bookingPreview.contactEmail}</span>
              </div>
              <div className="contact-item">
                <span className="label">Phone:</span>
                <span className="value">{bookingPreview.contactPhone}</span>
              </div>
            </div>
          </div>

          <div className="pricing-section">
            <h3>💰 Price Breakdown</h3>
            <div className="price-details">
              <div className="price-row">
                <span>Base Price per person</span>
                <span>₹{bookingPreview.flight.price.toLocaleString()}</span>
              </div>
              <div className="price-row">
                <span>Number of passengers</span>
                <span>× {bookingPreview.numberOfPassengers}</span>
              </div>
              <div className="price-row subtotal">
                <span>Subtotal</span>
                <span>₹{bookingPreview.totalPrice.toLocaleString()}</span>
              </div>
              <div className="price-row taxes">
                <span>Taxes & Fees</span>
                <span>Included</span>
              </div>
              <div className="price-row total">
                <span><strong>Total Amount</strong></span>
                <span><strong>₹{bookingPreview.totalPrice.toLocaleString()}</strong></span>
              </div>
            </div>
          </div>

          <div className="terms-section">
            <h3>📋 Terms & Conditions</h3>
            <div className="terms-content">
              <ul>
                <li>All passenger names must match government-issued photo ID</li>
                <li>Please arrive at the airport at least 2 hours before domestic flights</li>
                <li>Cancellation charges may apply as per airline policy</li>
                <li>Booking confirmation will be sent to the provided email address</li>
                <li>Flight timings are subject to change due to operational requirements</li>
              </ul>
              
              <div className="acceptance">
                <label className="checkbox-label">
                  <input type="checkbox" required />
                  <span>I accept the terms and conditions and confirm that all details are correct</span>
                </label>
              </div>
            </div>
          </div>

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          <div className="preview-actions">
            <button className="edit-button" onClick={onBack} disabled={loading}>
              ✏️ Edit Details
            </button>
            <button 
              className="confirm-button"
              onClick={handleConfirmBooking}
              disabled={loading}
            >
              {loading ? '⏳ Confirming...' : '✅ Confirm Booking'}
            </button>
          </div>

          <div className="security-note">
            <p>🔒 Your booking is secure. Payment processing has been skipped as requested for this demo.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPreview;