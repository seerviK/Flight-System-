import React, { createContext, useContext, useState, useEffect } from 'react';

// Create User Context
const UserContext = createContext();

// Custom hook to use the UserContext
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

// UserProvider component
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on app start
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  // Login function
  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  // Logout function
  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    // Clear any cached data that might interfere
    localStorage.removeItem('userSession');
  };

  // Update user profile
  const updateUser = (updatedUserData) => {
    const newUserData = { ...user, ...updatedUserData };
    setUser(newUserData);
    localStorage.setItem('user', JSON.stringify(newUserData));
  };

  // Check if user is logged in
  const isLoggedIn = () => {
    return user !== null;
  };

  // Get user ID
  const getUserId = () => {
    return user ? user.userId : null;
  };

  // Get user name
  const getUserName = () => {
    return user ? user.userName : null;
  };

  // Get user email
  const getUserEmail = () => {
    return user ? user.userEmail : null;
  };

  const contextValue = {
    user,
    loading,
    login,
    logout,
    updateUser,
    isLoggedIn,
    getUserId,
    getUserName,
    getUserEmail
  };

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
};