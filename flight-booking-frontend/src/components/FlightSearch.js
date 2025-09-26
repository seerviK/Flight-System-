import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FlightSearch = ({ onSearch }) => {
  const [formData, setFormData] = useState({
    departureAirportCode: '',
    arrivalAirportCode: '',
    departureDate: '',
    passengers: 1
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [airports, setAirports] = useState([]);
  const [airportsLoading, setAirportsLoading] = useState(true);

  // Load airports from backend on component mount
  useEffect(() => {
    const fetchAirports = async () => {
      try {
        setAirportsLoading(true);
        const response = await axios.get('http://localhost:8080/api/airports');
        setAirports(response.data || []);
        console.log('Loaded airports:', response.data);
      } catch (err) {
        console.error('Failed to load airports:', err);
        setError('Failed to load airports. Please ensure the backend server is running.');
        // Fallback to common airports if API fails
        setAirports([
          { code: 'DEL', name: 'Delhi', city: 'Delhi' },
          { code: 'BOM', name: 'Mumbai', city: 'Mumbai' },
          { code: 'JFK', name: 'John F. Kennedy International Airport', city: 'New York' },
          { code: 'LAX', name: 'Los Angeles International Airport', city: 'Los Angeles' }
        ]);
      } finally {
        setAirportsLoading(false);
      }
    };
    
    fetchAirports();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validation
    if (!formData.departureAirportCode || !formData.arrivalAirportCode || !formData.departureDate) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.departureAirportCode === formData.arrivalAirportCode) {
      setError('Departure and arrival airports must be different');
      return;
    }

    if (formData.passengers < 1 || formData.passengers > 9) {
      setError('Number of passengers must be between 1 and 9');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.get('http://localhost:8080/api/flights/search', {
        params: {
          departureAirportCode: formData.departureAirportCode,
          arrivalAirportCode: formData.arrivalAirportCode,
          departureDate: formData.departureDate,
          passengers: formData.passengers
        }
      });

      if (response.data && response.data.length > 0) {
        onSearch(formData, response.data);
      } else {
        setError('No flights found for the selected route and date. Please try different criteria.');
      }
    } catch (err) {
      console.error('Search error:', err);
      if (err.response && err.response.status === 404) {
        setError('No flights found for the selected route and date.');
      } else {
        setError('Failed to search flights. Please ensure the backend server is running and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="flight-search">
      <div className="search-container">
        <h2>🌍 Find Your Perfect Flight</h2>
        
        <form onSubmit={handleSubmit} className="search-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="departureAirportCode">✈️ Departure From</label>
              <select
                id="departureAirportCode"
                name="departureAirportCode"
                value={formData.departureAirportCode}
                onChange={handleInputChange}
                required
              >
                <option value="">
                  {airportsLoading ? '🔄 Loading airports...' : '📍 Choose departure city'}
                </option>
                {airports.map(airport => (
                  <option key={airport.code} value={airport.code}>
                    {airport.name} ({airport.code}) - {airport.city}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="arrivalAirportCode">🛬 Destination To</label>
              <select
                id="arrivalAirportCode"
                name="arrivalAirportCode"
                value={formData.arrivalAirportCode}
                onChange={handleInputChange}
                required
              >
                <option value="">
                  {airportsLoading ? '🔄 Loading airports...' : '🎯 Choose destination'}
                </option>
                {airports.map(airport => (
                  <option key={airport.code} value={airport.code}>
                    {airport.name} ({airport.code}) - {airport.city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="departureDate">📅 Travel Date</label>
              <input
                type="date"
                id="departureDate"
                name="departureDate"
                value={formData.departureDate}
                onChange={handleInputChange}
                min={today}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="passengers">👥 Travelers</label>
              <select
                id="passengers"
                name="passengers"
                value={formData.passengers}
                onChange={handleInputChange}
                required
              >
                {[1,2,3,4,5,6,7,8,9].map(num => (
                  <option key={num} value={num}>{num} {num === 1 ? '👤 Traveler' : '👥 Travelers'}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          <div className="form-actions">
            <button 
              type="submit" 
              className="search-button"
              disabled={loading || airportsLoading}
            >
              {loading ? '✈️ Finding Flights...' : airportsLoading ? '⏳ Loading...' : '� Find Flights'}
            </button>
          </div>
        </form>

        <div className="search-tips">
          <h3>💡 Search Tips</h3>
          <ul>
            <li>Select different departure and arrival airports</li>
            <li>Choose a departure date from today onwards</li>
            <li>You can search for up to 9 passengers</li>
            <li>Make sure the backend server is running on port 8080</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FlightSearch;