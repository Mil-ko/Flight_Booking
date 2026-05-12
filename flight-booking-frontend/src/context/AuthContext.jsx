import React, { createContext, useContext, useEffect, useState } from 'react';
import { LOCAL_STORAGE_KEYS } from '../constants';
import { API_BASE_URL } from '../constants';
import axios from 'axios'
import { Navigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN),
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    const initAuth = () => {
      const token = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
      const userData = localStorage.getItem(LOCAL_STORAGE_KEYS.USER_DATA);

      if (token && userData) {
        setState({
          token,
          user: JSON.parse(userData),
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initAuth();
  }, []);

 const login = async (email, password) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/login`, {
      email,
      password,
    });

    const { user, token } = res.data;
             
// normalize role
const normalizedUser = {
           ...user,
           role: user.role?.toLowerCase(), // 👈 THIS FIXES EVERYTHING
         };
    if (!user || !token) {
      console.error('Invalid response from server');
      return false;
    }

    console.log('login success:', res.data);

    localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, token);
    localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(user));

    setState({
      token,
      user,
      isAuthenticated: true,
      isLoading: false,
    });

    return true;

  } catch (err) {
    console.error('Login error:', err.response?.data || err.message);
    return false;
  }
};

  const register = async (name, email, password) => {
    
         const res = await axios.post(`${API_BASE_URL}/auth/register`, {
      email,
      password,
      fullName:name
    });
     console.log(email,name ,password)
    localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, token);
    localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(user));
    setState({
      token,
      user,
      isAuthenticated: true,
      isLoading: false,
    });
    
    return true;
  };

  const logout = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_DATA);
    setState({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  };

  const updateUser = (user) => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(user));
    setState((prev) => ({ ...prev, user }));
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, register, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
