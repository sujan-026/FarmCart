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
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import { farmerAPI } from '../../lib/supabase';
import DatabaseService from '../../services/DatabaseService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const PredictCropScreen = () => {
  const { user } = useAuth();
  const [soilData, setSoilData] = useState({
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    pH: '',
  });
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const { weatherData, location } = useLocation();

  const handleInputChange = (field, value) => {
    setSoilData(prev => ({ ...prev, [field]: value }));
  };

  const validateInputs = () => {
    const { nitrogen, phosphorus, potassium, pH } = soilData;
    
    if (!nitrogen || !phosphorus || !potassium || !pH) {
      Alert.alert('Error', 'Please fill all soil parameters');
      return false;
    }

    const n = parseFloat(nitrogen);
    const p = parseFloat(phosphorus);
    const k = parseFloat(potassium);
    const phValue = parseFloat(pH);

    if (isNaN(n) || isNaN(p) || isNaN(k) || isNaN(phValue)) {
      Alert.alert('Error', 'Please enter valid numeric values');
      return false;
    }

    if (phValue < 0 || phValue > 14) {
      Alert.alert('Error', 'pH value should be between 0 and 14');
      return false;
    }

    return true;
  };

  const predictCrop = async () => {
    if (!validateInputs()) return;

    setLoading(true);
    try {
      // Simulate AI prediction based on soil and weather data
      const { nitrogen, phosphorus, potassium, pH } = soilData;
      const n = parseFloat(nitrogen);
      const p = parseFloat(phosphorus);
      const k = parseFloat(potassium);
      const phValue = parseFloat(pH);

      // Simple prediction logic (in production, this would call an AI service)
      let recommendedCrop = '';
      let confidence = 0;
      let reasoning = '';

      if (n > 50 && p > 30 && k > 40 && phValue >= 6.0 && phValue <= 7.5) {
        recommendedCrop = 'Wheat';
        confidence = 92;
        reasoning = 'High nitrogen and balanced NPK with optimal pH for wheat cultivation';
      } else if (n > 40 && p > 25 && k > 35 && phValue >= 5.5 && phValue <= 7.0) {
        recommendedCrop = 'Rice';
        confidence = 88;
        reasoning = 'Good NPK balance suitable for rice with appropriate pH range';
      } else if (k > 60 && phValue >= 6.0 && phValue <= 8.0) {
        recommendedCrop = 'Potato';
        confidence = 85;
        reasoning = 'High potassium content ideal for potato cultivation';
      } else if (phValue >= 7.0 && phValue <= 8.5) {
        recommendedCrop = 'Barley';
        confidence = 78;
        reasoning = 'Alkaline soil conditions favorable for barley growth';
      } else {
        recommendedCrop = 'Maize';
        confidence = 75;
        reasoning = 'Versatile crop suitable for current soil conditions';
      }

      // Factor in weather conditions
      if (weatherData) {
        if (weatherData.temperature > 30 && weatherData.humidity > 70) {
          if (recommendedCrop !== 'Rice') {
            recommendedCrop = 'Rice';
            confidence = Math.min(confidence + 5, 95);
            reasoning += '. Hot and humid weather is ideal for rice cultivation';
          }
        } else if (weatherData.temperature < 20) {
          if (recommendedCrop !== 'Wheat') {
            recommendedCrop = 'Wheat';
            confidence = Math.min(confidence + 3, 95);
            reasoning += '. Cool weather conditions favor wheat growth';
          }
        }
      }

      const predictionResult = {
        crop: recommendedCrop,
        confidence,
        reasoning,
        soilSuitability: {
          nitrogen: n > 40 ? 'Good' : n > 20 ? 'Moderate' : 'Low',
          phosphorus: p > 25 ? 'Good' : p > 15 ? 'Moderate' : 'Low',
          potassium: k > 35 ? 'Good' : k > 20 ? 'Moderate' : 'Low',
          pH: phValue >= 6.0 && phValue <= 7.5 ? 'Optimal' : 'Acceptable',
        },
        recommendations: [
          'Consider soil testing every 6 months',
          'Monitor weather patterns for optimal planting time',
          'Ensure proper irrigation based on crop requirements',
        ],
      };

      setPrediction(predictionResult);

      // Save soil data and prediction to database
      if (user) {
        try {
          // First, save soil data to database
          const soilDataForDB = {
            farmer_id: user.id,
            field_name: 'Main Field', // Default field name
            nitrogen_level: n,
            phosphorus_level: p,
            potassium_level: k,
            ph_level: phValue,
            test_date: new Date().toISOString().split('T')[0],
            location: location ? `POINT(${location.coords.longitude} ${location.coords.latitude})` : null,
            notes: 'Data entered for crop prediction',
          };

          const soilResult = await DatabaseService.addSoilData(soilDataForDB);
          let soilDataId = null;
          if (soilResult.success) {
            soilDataId = soilResult.data.id;
            console.log('✅ Soil data saved successfully');
          }

          // Save prediction to database
          const predictionData = {
            farmer_id: user.id,
            prediction_type: 'crop',
            input_data: {
              nitrogen: n,
              phosphorus: p,
              potassium: k,
              pH: phValue,
              weather: weatherData,
              location: location?.coords,
            },
            output_data: predictionResult,
            confidence_score: confidence,
            crop_type: recommendedCrop,
            soil_data_id: soilDataId,
            notes: 'AI-generated crop recommendation based on soil and weather data',
          };

          const predictionSaveResult = await DatabaseService.savePrediction(predictionData);
          if (predictionSaveResult.success) {
            console.log('✅ Prediction saved to database successfully');
          } else {
            console.warn('⚠️ Failed to save prediction:', predictionSaveResult.error);
          }
        } catch (saveError) {
          console.error('Error saving data:', saveError);
          // Don't show error to user as prediction still worked
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate prediction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const PredictionResult = ({ prediction }) => (
    <Card style={styles.predictionCard}>
      <View style={styles.predictionHeader}>
        <Ionicons name="leaf" size={32} color={theme.colors.primary} />
        <View style={styles.predictionTitle}>
          <Text style={styles.cropName}>{prediction.crop}</Text>
          <Text style={styles.confidence}>Confidence: {prediction.confidence}%</Text>
        </View>
      </View>

      <Text style={styles.reasoning}>{prediction.reasoning}</Text>

      <View style={styles.suitabilitySection}>
        <Text style={styles.sectionTitle}>Soil Suitability Analysis</Text>
        {Object.entries(prediction.soilSuitability).map(([key, value]) => (
          <View key={key} style={styles.suitabilityRow}>
            <Text style={styles.parameterName}>{key.charAt(0).toUpperCase() + key.slice(1)}:</Text>
            <Text style={[
              styles.parameterValue,
              { color: value === 'Good' || value === 'Optimal' ? theme.colors.secondary : 
                       value === 'Moderate' || value === 'Acceptable' ? theme.colors.accent : '#FF5252' }
            ]}>
              {value}
            </Text>
          </View>
        ))}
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
          <Text style={styles.title}>Crop Prediction</Text>
          <Text style={styles.subtitle}>
            Enter your soil parameters to get AI-powered crop recommendations
          </Text>
        </View>

        <Card style={styles.inputCard}>
          <Text style={styles.cardTitle}>Soil Parameters</Text>
          
          <Input
            label="Nitrogen (N) - mg/kg"
            value={soilData.nitrogen}
            onChangeText={(value) => handleInputChange('nitrogen', value)}
            keyboardType="numeric"
            placeholder="e.g., 45"
          />

          <Input
            label="Phosphorus (P) - mg/kg"
            value={soilData.phosphorus}
            onChangeText={(value) => handleInputChange('phosphorus', value)}
            keyboardType="numeric"
            placeholder="e.g., 30"
          />

          <Input
            label="Potassium (K) - mg/kg"
            value={soilData.potassium}
            onChangeText={(value) => handleInputChange('potassium', value)}
            keyboardType="numeric"
            placeholder="e.g., 35"
          />

          <Input
            label="Soil pH"
            value={soilData.pH}
            onChangeText={(value) => handleInputChange('pH', value)}
            keyboardType="numeric"
            placeholder="e.g., 6.5"
          />

          <Button
            title="Predict Best Crop"
            onPress={predictCrop}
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
    marginBottom: theme.spacing.md,
  },
  predictionTitle: {
    marginLeft: theme.spacing.md,
  },
  cropName: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
  },
  confidence: {
    fontSize: theme.typography.label.size,
    color: theme.colors.primary,
    fontWeight: theme.typography.label.fontWeight,
  },
  reasoning: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.body.lineHeight,
    marginBottom: theme.spacing.lg,
  },
  suitabilitySection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  suitabilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  parameterName: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  parameterValue: {
    fontSize: theme.typography.body.size,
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

export default PredictCropScreen;
