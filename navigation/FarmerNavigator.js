import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';

// Farmer Screens
import FarmerDashboard from '../screens/farmer/FarmerDashboard';
import PredictCropScreen from '../screens/farmer/PredictCropScreen';
import PredictYieldScreen from '../screens/farmer/PredictYieldScreen';
import PredictPriceScreen from '../screens/farmer/PredictPriceScreen';
import CropQualityScreen from '../screens/farmer/CropQualityScreen';
import FarmerProfileScreen from '../screens/farmer/FarmerProfileScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const FarmerTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.inactive,
        tabBarStyle: {
          backgroundColor: theme.colors.backgroundLight,
          borderTopColor: theme.colors.border,
          paddingBottom: 5,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={FarmerDashboard} />
      <Tab.Screen name="Profile" component={FarmerProfileScreen} />
    </Tab.Navigator>
  );
};

const FarmerNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.backgroundLight,
        },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: {
          fontWeight: theme.typography.heading.fontWeight,
        },
      }}
    >
      <Stack.Screen 
        name="FarmerTabs" 
        component={FarmerTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="PredictCrop" 
        component={PredictCropScreen}
        options={{ title: 'Crop Prediction' }}
      />
      <Stack.Screen 
        name="PredictYield" 
        component={PredictYieldScreen}
        options={{ title: 'Yield Prediction' }}
      />
      <Stack.Screen 
        name="PredictPrice" 
        component={PredictPriceScreen}
        options={{ title: 'Price Prediction' }}
      />
      <Stack.Screen 
        name="CropQuality" 
        component={CropQualityScreen}
        options={{ title: 'AI Crop Quality' }}
      />
    </Stack.Navigator>
  );
};

export default FarmerNavigator;
