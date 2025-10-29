import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();
export function useAuth() { return useContext(AuthContext); }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('medi_token');
    const userData = localStorage.getItem('medi_user');
    
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        // Ensure _id is available
        if (!parsedUser._id && parsedUser.id) {
          parsedUser._id = parsedUser.id;
        }
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('medi_token');
        localStorage.removeItem('medi_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (data) => {
    const userObj = data.user || data;
    // Ensure _id is set properly
    if (!userObj._id && userObj.id) {
      userObj._id = userObj.id;
    }
    
    localStorage.setItem('medi_token', data.token || '');
    localStorage.setItem('medi_user', JSON.stringify(userObj));
    setUser(userObj);
  };

  const logout = () => {
    localStorage.removeItem('medi_token');
    localStorage.removeItem('medi_user');
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}