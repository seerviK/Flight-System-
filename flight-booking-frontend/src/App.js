import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import './App.css';
import { UserProvider, useUser } from './contexts/UserContext';
import HomePage from './components/HomePage';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import FlightSearch from './components/FlightSearch';
import FlightResults from './components/FlightResults';
import BookingForm from './components/BookingForm';
import BookingPreview from './components/BookingPreview';

// Protected Route component
function ProtectedRoute({ children }) {
  const { user } = useUser();
  const location = useLocation();
  
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  return children;
}

// Main App Header component
function AppHeader() {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (location.pathname === '/') {
    return null; // Don't show header on home page
  }

  return (
    <header className="App-header">
      <div className="header-left">
        <h1 onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          ✈️ Flight Booking - Premium Service
        </h1>
      </div>
      <div className="header-right">
        {user && (
          <>
            <span className="welcome-text">Welcome, {user.userName}!</span>
            <button className="logout-btn" onClick={handleLogout}>
              🚪 Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
}

// Flight Booking App component (the original app logic)
function FlightBookingApp() {
  const [currentStep, setCurrentStep] = useState('search');
  const [searchParams, setSearchParams] = useState(null);
  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [bookingPreview, setBookingPreview] = useState(null);
  const navigate = useNavigate();

  const handleSearch = (params, results) => {
    setSearchParams(params);
    setFlights(results);
    setCurrentStep('results');
  };

  const handleFlightSelect = (flight) => {
    setSelectedFlight(flight);
    setCurrentStep('booking');
  };

  const handleBookingSubmit = () => {
    setCurrentStep('preview');
  };

  const handleBookingPreview = (preview) => {
    setBookingPreview(preview);
  };

  const handleConfirmBooking = () => {
    alert('Booking confirmed! (Payment processing skipped as requested)');
    handleBackToSearch();
  };

  const handleBackToSearch = () => {
    setCurrentStep('search');
    setSearchParams(null);
    setFlights([]);
    setSelectedFlight(null);
    setBookingPreview(null);
  };

  const handleBackToResults = () => {
    setCurrentStep('results');
    setSelectedFlight(null);
    setBookingPreview(null);
  };

  return (
    <div className="booking-app">
      <nav className="booking-nav">
        <button 
          className={currentStep === 'search' ? 'active' : ''} 
          onClick={handleBackToSearch}
        >
          🔍 Search
        </button>
        {currentStep !== 'search' && (
          <>
            <span>✦</span>
            <button 
              className={currentStep === 'results' ? 'active' : ''} 
              onClick={currentStep !== 'search' ? handleBackToResults : undefined}
              disabled={currentStep === 'search'}
            >
              📋 Results
            </button>
          </>
        )}
        {(currentStep === 'booking' || currentStep === 'preview') && (
          <>
            <span>✦</span>
            <button className={currentStep === 'booking' ? 'active' : ''} disabled>
              📝 Booking
            </button>
          </>
        )}
        {currentStep === 'preview' && (
          <>
            <span>✦</span>
            <button className="active" disabled>
              👀 Preview
            </button>
          </>
        )}
      </nav>

      <main className="App-main">
        {currentStep === 'search' && (
          <FlightSearch onSearch={handleSearch} />
        )}

        {currentStep === 'results' && (
          <FlightResults 
            flights={flights}
            searchParams={searchParams}
            onFlightSelect={handleFlightSelect}
            onBackToSearch={handleBackToSearch}
          />
        )}

        {currentStep === 'booking' && (
          <BookingForm 
            selectedFlight={selectedFlight}
            searchParams={searchParams}
            onSubmit={handleBookingSubmit}
            onPreview={handleBookingPreview}
            onBack={handleBackToResults}
          />
        )}

        {currentStep === 'preview' && (
          <BookingPreview 
            bookingPreview={bookingPreview}
            onConfirm={handleConfirmBooking}
            onBack={() => setCurrentStep('booking')}
          />
        )}
      </main>
    </div>
  );
}

// Auth Forms component
function AuthForms() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const { login } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = (userData) => {
    // Call UserContext login to update the global state
    login(userData);
    const from = location.state?.from?.pathname || '/booking';
    navigate(from);
  };

  const handleRegister = () => {
    setShowRegister(false);
    setShowLogin(true);
  };

  return (
    <div className="auth-container">
      <HomePage 
        onLoginClick={() => setShowLogin(true)} 
      />
      
      {showLogin && (
        <LoginForm 
          onClose={() => setShowLogin(false)}
          onLogin={handleLogin}
          onRegisterClick={() => {
            setShowLogin(false);
            setShowRegister(true);
          }}
        />
      )}
      
      {showRegister && (
        <RegisterForm 
          onClose={() => setShowRegister(false)}
          onRegister={handleRegister}
          onLoginClick={() => {
            setShowRegister(false);
            setShowLogin(true);
          }}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <UserProvider>
      <Router>
        <div className="App">
          <AppHeader />
          
          <Routes>
            <Route path="/" element={<AuthForms />} />
            <Route path="/login" element={<AuthForms />} />
            <Route path="/register" element={<AuthForms />} />
            <Route 
              path="/booking/*" 
              element={
                <ProtectedRoute>
                  <FlightBookingApp />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </UserProvider>
  );
}

export default App;
