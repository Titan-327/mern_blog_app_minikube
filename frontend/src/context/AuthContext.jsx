import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Pull initial state from localStorage
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('userInfo');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Effect to sync state changes to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('userInfo', JSON.stringify(user));
    } else {
      localStorage.removeItem('userInfo');
    }
  }, [user]);

  const login = (userData) => {
    setUser(userData); // Effect handles localStorage
  };

  const logout = () => {
    setUser(null); // Effect handles removal
  };

  /**
   * updateUserInfo
   * Use this after a successful profile update API call
   * to refresh the user's name or profile picture path in the UI.
   */
  const updateUserInfo = (newData) => {
    setUser((prev) => ({
      ...prev,
      ...newData
    }));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUserInfo }}>
      {children}
    </AuthContext.Provider>
  );
};