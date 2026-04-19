import { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const navigate = useNavigate();

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      const userData = response.data;
      setUser(userData);
      
      const role = userData.role;
      // Redirect based on role
      switch (role) {
          case 'warden': navigate('/warden-dashboard'); break;
          case 'admin': navigate('/admin-dashboard'); break;
          case 'staff': navigate('/staff-dashboard'); break;
          case 'security': navigate('/security-dashboard'); break;
          case 'dayscholar': navigate('/dayscholar-dashboard'); break;
          case 'parent': navigate('/parent-dashboard'); break;
          default: navigate('/hostel-dashboard'); break;
      }
      return userData;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    navigate('/');
  };

  // loading check removed since it's no longer used

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
