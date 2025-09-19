import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, authAPI, farmerAPI, retailerAPI } from '../lib/supabase';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthState();
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await loadUserProfile(session.user);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setUserProfile(null);
          await AsyncStorage.removeItem('user');
          await AsyncStorage.removeItem('userProfile');
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const checkAuthState = async () => {
    try {
      // Check Supabase session first
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (session?.user && !error) {
        await loadUserProfile(session.user);
      } else {
        // Fallback to AsyncStorage for offline support
        const userData = await AsyncStorage.getItem('user');
        const profileData = await AsyncStorage.getItem('userProfile');
        
        if (userData) {
          setUser(JSON.parse(userData));
          if (profileData) {
            setUserProfile(JSON.parse(profileData));
          }
        }
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserProfile = async (authUser) => {
    try {
      // Get user data from users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (userError) {
        console.error('Error loading user data:', userError);
        return;
      }

      setUser(userData);
      await AsyncStorage.setItem('user', JSON.stringify(userData));

      // Load role-specific profile
      if (userData.role === 'farmer') {
        const { data: profile } = await farmerAPI.getProfile(userData.id);
        if (profile) {
          setUserProfile(profile);
          await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
        }
      } else if (userData.role === 'retailer') {
        const { data: profile } = await retailerAPI.getProfile(userData.id);
        if (profile) {
          setUserProfile(profile);
          await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
        }
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  const register = async (email, password, userData) => {
    try {
      setLoading(true);
      console.log('🔹 Registration started with userData:', userData);
      
      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await authAPI.signUp(
        email, 
        password, 
        userData
      );

      if (authError) throw authError;
      console.log('✅ Auth signup successful:', authData.user.id);

      // Create user record in users table
      const userInsertData = {
        id: authData.user.id,
        email: authData.user.email || "sujanvarsha86@gmail.com",
        name: userData.name || "Sujan P",
        phone: userData.phone || "+91-9876543210",
        role: userData.role,
      };
      console.log('🔹 Inserting user with data:', userInsertData);
      
      const { data: userRecord, error: userError } = await supabase
        .from('users')
        .insert(userInsertData)
        .select()
        .single();

      if (userError) {
        console.error('❌ User insert error:', userError);
        throw userError;
      }
      console.log('✅ User record created:', userRecord);

      // Create role-specific profile
      if (userData.role === 'farmer') {
        await farmerAPI.createProfile({
          user_id: authData.user.id,
          farm_name: userData.farmName || '',
          city: userData.city || '',
          state: userData.state || '',
        });
      } else if (userData.role === 'retailer') {
        await retailerAPI.createProfile({
          user_id: authData.user.id,
          business_name: userData.businessName || '',
          business_type: userData.businessType || 'grocery',
          city: userData.city || '',
          state: userData.state || '',
        });
      }

      return { success: true, user: userRecord };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      
      const { data, error } = await authAPI.signIn(email, password);
      if (error) throw error;
      console.log('login data =>', data);
      // Profile will be loaded by onAuthStateChange
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      
      // Clear Supabase session
      await authAPI.signOut();
      
      // Clear local storage
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('userProfile');
      
      // Clear state
      setUser(null);
      setUserProfile(null);
      
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('Error logging out:', error);
      // Even if there's an error, clear the local state to ensure logout
      setUser(null);
      setUserProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (updatedData) => {
    try {
      // Update in database
      const { data, error } = await supabase
        .from('users')
        .update(updatedData)
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;

      // Update local state
      setUser(data);
      await AsyncStorage.setItem('user', JSON.stringify(data));
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const updateProfile = async (profileData) => {
    try {
      if (!user) return;

      let updatedProfile;
      
      if (user.role === 'farmer') {
        // If no profile exists, create one
        if (!userProfile) {
          const { data, error } = await farmerAPI.createProfile({
            user_id: user.id,
            ...profileData
          });
          if (error) throw error;
          updatedProfile = data;
        } else {
          // Update existing profile
          const { data, error } = await farmerAPI.updateProfile(user.id, profileData);
          if (error) throw error;
          updatedProfile = data;
        }
      } else if (user.role === 'retailer') {
        // If no profile exists, create one
        if (!userProfile) {
          const { data, error } = await retailerAPI.createProfile({
            user_id: user.id,
            ...profileData
          });
          if (error) throw error;
          updatedProfile = data;
        } else {
          // Update existing profile
          const { data, error } = await retailerAPI.updateProfile(user.id, profileData);
          if (error) throw error;
          updatedProfile = data;
        }
      }

      if (updatedProfile) {
        setUserProfile(updatedProfile);
        await AsyncStorage.setItem('userProfile', JSON.stringify(updatedProfile));
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  const value = {
    user,
    userProfile,
    register,
    login,
    logout,
    updateUser,
    updateProfile,
    loading,
    isAuthenticated: !!user,
    isFarmer: user?.role === 'farmer',
    isRetailer: user?.role === 'retailer',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
