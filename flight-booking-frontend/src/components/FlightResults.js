import React, { useState, useMemo } from 'react';

const FlightResults = ({ flights, searchParams, onFlightSelect, onBackToSearch }) => {
  const [filters, setFilters] = useState({
    sortBy: 'price',
    airline: '',
    minPrice: '',
    maxPrice: '',
    maxDuration: '',
    earliestDeparture: '',
    latestArrival: ''
  });

  // Get unique airlines for filter dropdown
  const airlines = useMemo(() => {
    const uniqueAirlines = [...new Set(flights.map(flight => flight.airline))];
    return uniqueAirlines.sort();
  }, [flights]);

  // Filter and sort flights based on current filters
  const filteredFlights = useMemo(() => {
    let filtered = [...flights];

    // Apply filters
    if (filters.airline) {
      filtered = filtered.filter(flight => flight.airline === filters.airline);
    }

    if (filters.minPrice) {
      filtered = filtered.filter(flight => flight.price >= parseFloat(filters.minPrice));
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(flight => flight.price <= parseFloat(filters.maxPrice));
    }

    if (filters.maxDuration) {
      filtered = filtered.filter(flight => flight.duration <= parseInt(filters.maxDuration));
    }

    if (filters.earliestDeparture) {
      filtered = filtered.filter(flight => {
        const flightTime = new Date(flight.departureTime).toTimeString().slice(0, 5);
        return flightTime >= filters.earliestDeparture;
      });
    }

    if (filters.latestArrival) {
      filtered = filtered.filter(flight => {
        const flightTime = new Date(flight.arrivalTime).toTimeString().slice(0, 5);
        return flightTime <= filters.latestArrival;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'price':
          return a.price - b.price;
        case 'duration':
          return a.duration - b.duration;
        case 'departure_time':
          return new Date(a.departureTime) - new Date(b.departureTime);
        case 'arrival_time':
          return new Date(a.arrivalTime) - new Date(b.arrivalTime);
        default:
          return 0;
      }
    });

    return filtered;
  }, [flights, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      sortBy: 'price',
      airline: '',
      minPrice: '',
      maxPrice: '',
      maxDuration: '',
      earliestDeparture: '',
      latestArrival: ''
    });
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString([], {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  return (
    <div className="flight-results">
      <div className="results-header">
        <div className="search-summary">
          <h2>✈️ Flight Results</h2>
          <p>
            <strong>{searchParams.departureAirportCode} → {searchParams.arrivalAirportCode}</strong> • 
            {formatDate(searchParams.departureDate)} • 
            {searchParams.passengers} {searchParams.passengers === 1 ? 'Passenger' : 'Passengers'}
          </p>
          <p className="results-count">
            Found {filteredFlights.length} of {flights.length} flights
          </p>
        </div>
        
        <button className="back-button" onClick={onBackToSearch}>
          ← New Search
        </button>
      </div>

      <div className="results-container">
        <div className="filters-sidebar">
          <div className="filters-header">
            <h3>🔧 Filters & Sort</h3>
            <button onClick={clearFilters} className="clear-filters">
              Clear All
            </button>
          </div>

          <div className="filter-group">
            <label>Sort By</label>
            <select name="sortBy" value={filters.sortBy} onChange={handleFilterChange}>
              <option value="price">Price (Low to High)</option>
              <option value="duration">Duration (Short to Long)</option>
              <option value="departure_time">Departure Time</option>
              <option value="arrival_time">Arrival Time</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Airline</label>
            <select name="airline" value={filters.airline} onChange={handleFilterChange}>
              <option value="">All Airlines</option>
              {airlines.map(airline => (
                <option key={airline} value={airline}>{airline}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Price Range</label>
            <div className="price-inputs">
              <input
                type="number"
                name="minPrice"
                placeholder="Min"
                value={filters.minPrice}
                onChange={handleFilterChange}
                min="0"
              />
              <input
                type="number"
                name="maxPrice"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                min="0"
              />
            </div>
          </div>

          <div className="filter-group">
            <label>Max Duration (minutes)</label>
            <input
              type="number"
              name="maxDuration"
              placeholder="e.g., 180"
              value={filters.maxDuration}
              onChange={handleFilterChange}
              min="0"
            />
          </div>

          <div className="filter-group">
            <label>Departure Time After</label>
            <input
              type="time"
              name="earliestDeparture"
              value={filters.earliestDeparture}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label>Arrival Time Before</label>
            <input
              type="time"
              name="latestArrival"
              value={filters.latestArrival}
              onChange={handleFilterChange}
            />
          </div>
        </div>

        <div className="flights-list">
          {filteredFlights.length === 0 ? (
            <div className="no-results">
              <h3>😞 No flights match your filters</h3>
              <p>Try adjusting your filters or clearing them to see more options.</p>
              <button onClick={clearFilters} className="clear-filters-button">
                Clear Filters
              </button>
            </div>
          ) : (
            filteredFlights.map((flight) => (
              <div key={flight.id} className="flight-card">
                <div className="flight-info">
                  <div className="airline-section">
                    <h3 className="airline">{flight.airline}</h3>
                    <p className="flight-number">{flight.flightNumber}</p>
                  </div>

                  <div className="route-section">
                    <div className="departure">
                      <div className="time">{formatTime(flight.departureTime)}</div>
                      <div className="airport">{flight.departureAirport.code}</div>
                      <div className="city">{flight.departureAirport.city}</div>
                    </div>

                    <div className="duration">
                      <div className="duration-line">
                        <span className="dot"></span>
                        <span className="line"></span>
                        <span className="dot"></span>
                      </div>
                      <div className="duration-text">{formatDuration(flight.duration)}</div>
                    </div>

                    <div className="arrival">
                      <div className="time">{formatTime(flight.arrivalTime)}</div>
                      <div className="airport">{flight.arrivalAirport.code}</div>
                      <div className="city">{flight.arrivalAirport.city}</div>
                    </div>
                  </div>

                  <div className="price-section">
                    <div className="price">₹{flight.price.toLocaleString()}</div>
                    <div className="per-person">per person</div>
                    <div className="total-price">
                      Total: ₹{(flight.price * searchParams.passengers).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flight-actions">
                  <button 
                    className="select-flight-button"
                    onClick={() => onFlightSelect(flight)}
                  >
                    Select Flight →
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FlightResults;