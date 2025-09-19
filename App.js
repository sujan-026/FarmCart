import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import AppNavigator from './navigation/AppNavigator';
import { theme } from './theme';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <LocationProvider>
          <StatusBar style="dark" backgroundColor={theme.colors.backgroundLight} />
          <AppNavigator />
        </LocationProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}