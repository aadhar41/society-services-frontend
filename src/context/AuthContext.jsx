import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { queryClient, clearTenantCache } from '../lib/queryClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [selectedSociety, setSelectedSociety] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allowedModules, setAllowedModules] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('sams_token');
    const societyId = localStorage.getItem('sams_society_id');

    if (token) {
      fetchUser(societyId);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async (societyId = null) => {
    try {
      const response = await api.get('/v2/auth/me');
      const userData = response.data.user;
      setUser(userData);

      // If we have a saved societyId, find it in user's societies
      if (societyId && userData.societies) {
        const society = userData.societies.find(s => s.id === parseInt(societyId, 10));
        if (society) {
          setSelectedSociety(society);
          fetchModules(society.id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch user', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const fetchModules = async (id = null) => {
    const sId = id || selectedSociety?.id;
    if (!sId) return;
    try {
      const response = await api.get('/v2/auth/modules', { headers: { 'X-Society-Id': sId } });
      setAllowedModules(response.data.data);
    } catch (err) {
      console.error('Failed to fetch modules', err);
    }
  };

  const login = async (credentials) => {
    const response = await api.post('/v2/auth/login', credentials);
    const { token, user } = response.data;
    clearTenantCache();
    localStorage.setItem('sams_token', token);
    setUser(user);
    return user;
  };

  const adminLogin = async (credentials) => {
    const response = await api.post('/v2/admin/login', credentials);
    const { token, user } = response.data;
    clearTenantCache();
    localStorage.setItem('sams_token', token);
    setUser(user);
    return user;
  };

  const selectSociety = (society) => {
    // Cancel in-flight requests and drop old tenant data before switching
    queryClient.cancelQueries({ queryKey: ['society'] });
    queryClient.removeQueries({ queryKey: ['society'] });

    setSelectedSociety(society);
    if (society) {
      localStorage.setItem('sams_society_id', society.id);
      fetchModules(society.id);
    } else {
      localStorage.removeItem('sams_society_id');
      setAllowedModules([]);
    }
  };

  const logout = async () => {
    try {
      await api.post('/v2/auth/logout');
    } catch (error) {
      console.error('Logout failed', error);
    } finally {
      localStorage.removeItem('sams_token');
      localStorage.removeItem('sams_society_id');
      setSelectedSociety(null);
      setAllowedModules([]);
      setUser(null);
      clearTenantCache();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        selectedSociety,
        loading,
        allowedModules,
        login,
        adminLogin,
        logout,
        fetchUser,
        selectSociety,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
