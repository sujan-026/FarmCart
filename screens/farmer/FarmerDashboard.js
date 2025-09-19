import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import Card from '../../components/common/Card';

const FarmerDashboard = ({ navigation }) => {
  const { user } = useAuth();
  const { weatherData, location } = useLocation();
  console.log('weatherData =>', weatherData);
  console.log('location =>', location);
  const predictionCards = [
    {
      id: 'predict-crop',
      title: 'Predict Crop',
      description: 'Find the best crop for your soil',
      icon: 'leaf',
      color: theme.colors.primary,
      screen: 'PredictCrop',
    },
    {
      id: 'predict-yield',
      title: 'Predict Yield',
      description: 'Estimate your crop yield',
      icon: 'analytics',
      color: theme.colors.secondary,
      screen: 'PredictYield',
    },
    {
      id: 'predict-price',
      title: 'Predict Price',
      description: 'Get market price predictions',
      icon: 'cash',
      color: theme.colors.accent,
      screen: 'PredictPrice',
    },
    {
      id: 'crop-quality',
      title: 'AI Crop Quality',
      description: 'Analyze crop quality with AI',
      icon: 'camera',
      color: '#FF6B6B',
      screen: 'CropQuality',
    },
  ];

  const PredictionCard = ({ item }) => (
    <Card
      style={styles.predictionCard}
      onPress={() => navigation.navigate(item.screen)}
    >
      <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
        <Ionicons name={item.icon} size={32} color={theme.colors.white} />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDescription}>{item.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color={theme.colors.textMuted} />
    </Card>
  );

  const WeatherCard = () => (
    <Card style={styles.weatherCard}>
      <View style={styles.weatherHeader}>
        <Ionicons name="partly-sunny" size={24} color={theme.colors.accent} />
        <Text style={styles.weatherTitle}>Weather Conditions</Text>
      </View>
      {weatherData ? (
        <View style={styles.weatherContent}>
          <View style={styles.weatherRow}>
            <Text style={styles.weatherLabel}>Temperature:</Text>
            <Text style={styles.weatherValue}>{weatherData.temperature.toFixed(1)}°C</Text>
          </View>
          <View style={styles.weatherRow}>
            <Text style={styles.weatherLabel}>Humidity:</Text>
            <Text style={styles.weatherValue}>{weatherData.humidity.toFixed(1)}%</Text>
          </View>
          <View style={styles.weatherRow}>
            <Text style={styles.weatherLabel}>Rainfall:</Text>
            <Text style={styles.weatherValue}>{weatherData.rainfall.toFixed(1)}mm</Text>
          </View>
        </View>
      ) : (
        <Text style={styles.noWeatherText}>Weather data not available</Text>
      )}
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, {user?.name}! 👋</Text>
          <Text style={styles.subtitle}>Let's help you make better farming decisions</Text>
        </View>

        <WeatherCard />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI-Powered Predictions</Text>
          <View style={styles.predictionGrid}>
            {predictionCards.map((item) => (
              <PredictionCard key={item.id} item={item} />
            ))}
          </View>
        </View>

        <Card style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb" size={24} color={theme.colors.accent} />
            <Text style={styles.tipsTitle}>Today's Tip</Text>
          </View>
          <Text style={styles.tipsText}>
            Monitor soil moisture levels regularly. Proper irrigation timing can increase your yield by up to 20%.
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundMuted,
  },
  content: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  greeting: {
    fontSize: theme.typography.heading.sizes.h1,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  predictionGrid: {
    gap: theme.spacing.cardGap,
  },
  predictionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  cardDescription: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
  },
  weatherCard: {
    marginBottom: theme.spacing.lg,
  },
  weatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  weatherTitle: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginLeft: theme.spacing.sm,
  },
  weatherContent: {
    gap: theme.spacing.sm,
  },
  weatherRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weatherLabel: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  weatherValue: {
    fontSize: theme.typography.body.size,
    fontWeight: theme.typography.label.fontWeight,
    color: theme.colors.textPrimary,
  },
  noWeatherText: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textMuted,
    fontStyle: 'italic',
  },
  tipsCard: {
    backgroundColor: theme.colors.backgroundSuccess,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  tipsTitle: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginLeft: theme.spacing.sm,
  },
  tipsText: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.body.lineHeight,
  },
});

export default FarmerDashboard;
