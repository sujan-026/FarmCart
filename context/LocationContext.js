import React, { createContext, useContext, useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { commonAPI } from '../lib/supabase';

const LocationContext = createContext({});

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied');
        return false;
      }
      return true;
    } catch (error) {
      setError('Error requesting location permission');
      return false;
    }
  };

  const getCurrentLocation = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) return;

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      
      setLocation(location);
      await fetchWeatherData(location.coords.latitude, location.coords.longitude);
    } catch (error) {
      setError('Error getting location');
      console.error('Location error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherData = async (latitude, longitude) => {
    try {
      // Try to get weather data from database first
      const { data: existingWeather, error: weatherError } = await commonAPI.getWeatherData(latitude, longitude);
      
      if (!weatherError && existingWeather && existingWeather.length > 0) {
        const latestWeather = existingWeather[0];
        setWeatherData({
          temperature: latestWeather.temperature,
          humidity: latestWeather.humidity,
          rainfall: latestWeather.rainfall,
          windSpeed: latestWeather.wind_speed,
          pressure: latestWeather.pressure,
          uvIndex: latestWeather.uv_index,
          location: { latitude, longitude },
          lastUpdated: latestWeather.recorded_at,
        });
        return;
      }

      // Fallback to mock data and save to database
      const mockWeatherData = {
        temperature: 25 + Math.random() * 10, // 25-35°C
        humidity: 60 + Math.random() * 30, // 60-90%
        rainfall: Math.random() * 50, // 0-50mm
        windSpeed: Math.random() * 20, // 0-20 km/h
        pressure: 1000 + Math.random() * 50, // 1000-1050 hPa
        uvIndex: Math.random() * 11, // 0-11
        location: { latitude, longitude },
        lastUpdated: new Date().toISOString(),
      };
      
      // Save to database for future use
      try {
        await commonAPI.saveWeatherData({
          location: `POINT(${longitude} ${latitude})`,
          temperature: mockWeatherData.temperature,
          humidity: mockWeatherData.humidity,
          rainfall: mockWeatherData.rainfall,
          wind_speed: mockWeatherData.windSpeed,
          pressure: mockWeatherData.pressure,
          uv_index: mockWeatherData.uvIndex,
          weather_condition: 'Clear',
          recorded_at: mockWeatherData.lastUpdated,
          data_source: 'mock',
        });
      } catch (saveError) {
        console.error('Error saving weather data:', saveError);
      }
      
      setWeatherData(mockWeatherData);
    } catch (error) {
      console.error('Weather data error:', error);
    }
  };

  const value = {
    location,
    weatherData,
    loading,
    error,
    getCurrentLocation,
    requestLocationPermission,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};
