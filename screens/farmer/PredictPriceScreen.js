import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useLocation } from '../../context/LocationContext';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import DatabaseService from '../../services/DatabaseService';

const PredictPriceScreen = () => {
  const [cropData, setCropData] = useState({
    cropType: '',
    quantity: '',
    quality: '',
  });
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const { weatherData } = useLocation();
  const { user } = useAuth();

  const handleInputChange = (field, value) => {
    setCropData(prev => ({ ...prev, [field]: value }));
  };

  const validateInputs = () => {
    const { cropType, quantity, quality } = cropData;
    
    if (!cropType || !quantity || !quality) {
      Alert.alert('Error', 'Please fill all fields');
      return false;
    }

    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return false;
    }

    return true;
  };

  const predictPrice = async () => {
    if (!validateInputs()) return;

    setLoading(true);
    try {
      const { cropType, quantity, quality } = cropData;
      const qty = parseFloat(quantity);

      // Base prices per ton (in currency units)
      const basePrices = {
        wheat: 250,
        rice: 300,
        maize: 200,
        potato: 150,
        barley: 220,
        sugarcane: 50,
        cotton: 800,
        tomato: 400,
        onion: 300,
        carrot: 350,
      };

      const crop = cropType.toLowerCase();
      let basePrice = basePrices[crop] || 200;

      // Quality multiplier
      let qualityMultiplier = 1.0;
      switch (quality.toLowerCase()) {
        case 'excellent':
          qualityMultiplier = 1.3;
          break;
        case 'good':
          qualityMultiplier = 1.1;
          break;
        case 'fair':
          qualityMultiplier = 0.9;
          break;
        case 'poor':
          qualityMultiplier = 0.7;
          break;
        default:
          qualityMultiplier = 1.0;
      }

      // Seasonal factor based on weather
      let seasonalMultiplier = 1.0;
      if (weatherData) {
        const temp = weatherData.temperature;
        const rainfall = weatherData.rainfall;

        // Simulate seasonal demand/supply effects
        if (crop === 'wheat' && temp < 20) {
          seasonalMultiplier = 1.2; // High demand in winter
        } else if (crop === 'rice' && rainfall > 30) {
          seasonalMultiplier = 0.9; // Good harvest, lower prices
        } else if (crop === 'potato' && temp > 30) {
          seasonalMultiplier = 1.15; // Storage issues in heat
        }
      }

      // Market volatility (random factor)
      const volatilityFactor = 0.9 + Math.random() * 0.2; // ±10% volatility

      // Volume discount/premium
      let volumeFactor = 1.0;
      if (qty > 100) {
        volumeFactor = 0.95; // Bulk discount
      } else if (qty < 10) {
        volumeFactor = 1.05; // Small quantity premium
      }

      const finalPrice = basePrice * qualityMultiplier * seasonalMultiplier * volatilityFactor * volumeFactor;
      const totalValue = finalPrice * qty;

      // Market trends simulation
      const trends = [
        { period: '1 week', change: Math.random() * 10 - 5 },
        { period: '1 month', change: Math.random() * 20 - 10 },
        { period: '3 months', change: Math.random() * 30 - 15 },
      ];

      const predictionResult = {
        pricePerTon: finalPrice.toFixed(2),
        totalValue: totalValue.toFixed(2),
        quality: quality.charAt(0).toUpperCase() + quality.slice(1),
        factors: {
          basePrice: basePrice.toFixed(2),
          qualityBonus: ((qualityMultiplier - 1) * 100).toFixed(1),
          seasonalEffect: ((seasonalMultiplier - 1) * 100).toFixed(1),
          volumeEffect: ((volumeFactor - 1) * 100).toFixed(1),
        },
        marketTrends: trends,
        recommendations: [
          finalPrice > basePrice * 1.1 ? 'Good time to sell - prices are above average' : 'Consider waiting for better market conditions',
          'Monitor weather forecasts for seasonal price changes',
          'Consider direct sales to retailers for better margins',
          qty > 50 ? 'Large quantity - negotiate bulk pricing' : 'Small quantity - focus on premium markets',
        ],
        bestSellTime: getBestSellTime(crop),
      };

      setPrediction(predictionResult);

      // Save prediction to database
      if (user?.id) {
        try {
          const predictionData = {
            farmer_id: user.id,
            type: 'price',
            crop_type: cropType,
            input_data: {
              quantity: qty,
              quality: quality,
              weatherData: weatherData
            },
            prediction_result: predictionResult,
            created_at: new Date().toISOString()
          };
          
          const result = await DatabaseService.savePrediction(predictionData);
          if (result.success) {
            console.log('✅ Price prediction saved to database');
          } else {
            console.warn('⚠️ Failed to save price prediction:', result.error);
          }
        } catch (saveError) {
          console.error('Error saving price prediction:', saveError);
          // Don't show error to user as the prediction still worked
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate prediction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getBestSellTime = (crop) => {
    const sellTimes = {
      wheat: 'Post-harvest (March-May)',
      rice: 'Winter months (Nov-Jan)',
      maize: 'Summer season (Apr-Jun)',
      potato: 'Storage period (Dec-Feb)',
      barley: 'Spring season (Mar-May)',
      sugarcane: 'Crushing season (Nov-Apr)',
      cotton: 'Post-harvest (Oct-Dec)',
      tomato: 'Peak demand (Dec-Mar)',
      onion: 'Storage period (Jan-Mar)',
    };
    return sellTimes[crop.toLowerCase()] || 'Post-harvest season';
  };

  const PredictionResult = ({ prediction }) => (
    <Card style={styles.predictionCard}>
      <View style={styles.predictionHeader}>
        <Ionicons name="cash" size={32} color={theme.colors.accent} />
        <View style={styles.predictionTitle}>
          <Text style={styles.priceAmount}>₹{prediction.pricePerTon}/ton</Text>
          <Text style={styles.totalValue}>Total: ₹{prediction.totalValue}</Text>
        </View>
      </View>

      <View style={styles.qualitySection}>
        <Text style={styles.qualityLabel}>Quality Grade:</Text>
        <Text style={styles.qualityValue}>{prediction.quality}</Text>
      </View>

      <View style={styles.factorsSection}>
        <Text style={styles.sectionTitle}>Price Breakdown</Text>
        <View style={styles.factorRow}>
          <Text style={styles.factorName}>Base Price:</Text>
          <Text style={styles.factorValue}>₹{prediction.factors.basePrice}</Text>
        </View>
        <View style={styles.factorRow}>
          <Text style={styles.factorName}>Quality Bonus:</Text>
          <Text style={[
            styles.factorValue,
            { color: parseFloat(prediction.factors.qualityBonus) > 0 ? theme.colors.secondary : theme.colors.textPrimary }
          ]}>
            {prediction.factors.qualityBonus}%
          </Text>
        </View>
        <View style={styles.factorRow}>
          <Text style={styles.factorName}>Seasonal Effect:</Text>
          <Text style={[
            styles.factorValue,
            { color: parseFloat(prediction.factors.seasonalEffect) > 0 ? theme.colors.secondary : '#FF5252' }
          ]}>
            {prediction.factors.seasonalEffect}%
          </Text>
        </View>
        <View style={styles.factorRow}>
          <Text style={styles.factorName}>Volume Effect:</Text>
          <Text style={[
            styles.factorValue,
            { color: parseFloat(prediction.factors.volumeEffect) > 0 ? theme.colors.secondary : '#FF5252' }
          ]}>
            {prediction.factors.volumeEffect}%
          </Text>
        </View>
      </View>

      <View style={styles.trendsSection}>
        <Text style={styles.sectionTitle}>Market Trends</Text>
        {prediction.marketTrends.map((trend, index) => (
          <View key={index} style={styles.trendRow}>
            <Text style={styles.trendPeriod}>{trend.period}:</Text>
            <Text style={[
              styles.trendValue,
              { color: trend.change > 0 ? theme.colors.secondary : trend.change < 0 ? '#FF5252' : theme.colors.textPrimary }
            ]}>
              {trend.change > 0 ? '+' : ''}{trend.change.toFixed(1)}%
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.sellTimeSection}>
        <Text style={styles.sectionTitle}>Best Selling Time</Text>
        <Text style={styles.sellTime}>{prediction.bestSellTime}</Text>
      </View>

      <View style={styles.recommendationsSection}>
        <Text style={styles.sectionTitle}>Recommendations</Text>
        {prediction.recommendations.map((rec, index) => (
          <Text key={index} style={styles.recommendation}>• {rec}</Text>
        ))}
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Price Prediction</Text>
          <Text style={styles.subtitle}>
            Get AI-powered market price predictions for your crops
          </Text>
        </View>

        <Card style={styles.inputCard}>
          <Text style={styles.cardTitle}>Crop Details</Text>
          
          <Input
            label="Crop Type"
            value={cropData.cropType}
            onChangeText={(value) => handleInputChange('cropType', value)}
            placeholder="e.g., Wheat, Rice, Potato"
          />

          <Input
            label="Quantity (tons)"
            value={cropData.quantity}
            onChangeText={(value) => handleInputChange('quantity', value)}
            keyboardType="numeric"
            placeholder="e.g., 25"
          />

          <Input
            label="Quality Grade"
            value={cropData.quality}
            onChangeText={(value) => handleInputChange('quality', value)}
            placeholder="Excellent, Good, Fair, Poor"
          />

          <Button
            title="Predict Market Price"
            onPress={predictPrice}
            loading={loading}
            style={styles.predictButton}
          />
        </Card>

        {prediction && <PredictionResult prediction={prediction} />}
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
  title: {
    fontSize: theme.typography.heading.sizes.h1,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.body.lineHeight,
  },
  inputCard: {
    marginBottom: theme.spacing.lg,
  },
  cardTitle: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  predictButton: {
    marginTop: theme.spacing.sm,
  },
  predictionCard: {
    backgroundColor: theme.colors.backgroundSuccess,
  },
  predictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  predictionTitle: {
    marginLeft: theme.spacing.md,
  },
  priceAmount: {
    fontSize: theme.typography.heading.sizes.h1,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
  },
  totalValue: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
  },
  qualitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.small,
  },
  qualityLabel: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  qualityValue: {
    fontSize: theme.typography.body.size,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.primary,
  },
  factorsSection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  factorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  factorName: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  factorValue: {
    fontSize: theme.typography.body.size,
    fontWeight: theme.typography.label.fontWeight,
    color: theme.colors.textPrimary,
  },
  trendsSection: {
    marginBottom: theme.spacing.lg,
  },
  trendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  trendPeriod: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  trendValue: {
    fontSize: theme.typography.body.size,
    fontWeight: theme.typography.label.fontWeight,
  },
  sellTimeSection: {
    marginBottom: theme.spacing.lg,
  },
  sellTime: {
    fontSize: theme.typography.body.size,
    color: theme.colors.primary,
    fontWeight: theme.typography.label.fontWeight,
  },
  recommendationsSection: {
    marginTop: theme.spacing.sm,
  },
  recommendation: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.body.lineHeight,
    marginBottom: theme.spacing.xs,
  },
});

export default PredictPriceScreen;
