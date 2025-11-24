import React, { createContext, useState, useContext, useEffect } from 'react';
import { loginUser, registerUser, getCurrentUser, updateUserProfile, updateProfileImage as updateProfileImageService } from '../services/authService';
import { getToken, setToken, removeToken } from '../services/storage';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await getToken();
      if (token) {
        const userData = await getCurrentUser(token);
        console.log('User data loaded:', userData);
        setUser(userData);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      await removeToken();
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    try {
      const response = await loginUser(email, password);
      await setToken(response.token);
      console.log('Sign in response:', response);
      setUser(response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const signUp = async (username, email, password) => {
    try {
      const response = await registerUser(username, email, password);
      await setToken(response.token);
      console.log('Sign up response:', response);
      setUser(response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await removeToken();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const updateProfile = async (userData) => {
    try {
      const token = await getToken();
      const updatedUser = await updateUserProfile(userData, token);
      console.log('Profile updated:', updatedUser);
      setUser(updatedUser);
      return updatedUser;
    } catch (error) {
      throw error;
    }
  };

  const updateProfileImage = async (imageFile) => {
    try {
      const token = await getToken();
      console.log('Updating profile image with:', imageFile);
      const updatedUser = await updateProfileImageService(imageFile, token);
      console.log('Profile image updated:', updatedUser);
      
      // Update the user state with new image
      setUser(prevUser => ({
        ...prevUser,
        ...updatedUser
      }));
      
      return updatedUser;
    } catch (error) {
      console.error('Error in updateProfileImage:', error);
      throw error;
    }
  };

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    updateProfile,
    updateProfileImage,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};