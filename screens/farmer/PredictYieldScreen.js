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

const PredictYieldScreen = () => {
  const [farmData, setFarmData] = useState({
    cropType: '',
    farmSize: '',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    pH: '',
  });
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const { weatherData } = useLocation();
  const { user } = useAuth();

  const handleInputChange = (field, value) => {
    setFarmData(prev => ({ ...prev, [field]: value }));
  };

  const validateInputs = () => {
    const { cropType, farmSize, nitrogen, phosphorus, potassium, pH } = farmData;
    
    if (!cropType || !farmSize || !nitrogen || !phosphorus || !potassium || !pH) {
      Alert.alert('Error', 'Please fill all fields');
      return false;
    }

    const size = parseFloat(farmSize);
    const n = parseFloat(nitrogen);
    const p = parseFloat(phosphorus);
    const k = parseFloat(potassium);
    const phValue = parseFloat(pH);

    if (isNaN(size) || isNaN(n) || isNaN(p) || isNaN(k) || isNaN(phValue)) {
      Alert.alert('Error', 'Please enter valid numeric values');
      return false;
    }

    if (size <= 0) {
      Alert.alert('Error', 'Farm size must be greater than 0');
      return false;
    }

    if (phValue < 0 || phValue > 14) {
      Alert.alert('Error', 'pH value should be between 0 and 14');
      return false;
    }

    return true;
  };

  const predictYield = async () => {
    if (!validateInputs()) return;

    setLoading(true);
    try {
      const { cropType, farmSize, nitrogen, phosphorus, potassium, pH } = farmData;
      const size = parseFloat(farmSize);
      const n = parseFloat(nitrogen);
      const p = parseFloat(phosphorus);
      const k = parseFloat(potassium);
      const phValue = parseFloat(pH);

      // Base yield per hectare for different crops (tons/hectare)
      const baseYields = {
        wheat: 3.5,
        rice: 4.2,
        maize: 5.8,
        potato: 25.0,
        barley: 3.0,
        sugarcane: 70.0,
        cotton: 1.8,
      };

      const crop = cropType.toLowerCase();
      let baseYield = baseYields[crop] || 3.0;

      // Soil factor calculation
      let soilFactor = 1.0;
      
      // NPK optimization
      const optimalN = crop === 'rice' ? 120 : crop === 'wheat' ? 100 : 80;
      const optimalP = crop === 'potato' ? 60 : 40;
      const optimalK = crop === 'potato' ? 120 : 80;
      
      const nFactor = Math.min(n / optimalN, 1.5);
      const pFactor = Math.min(p / optimalP, 1.5);
      const kFactor = Math.min(k / optimalK, 1.5);
      
      soilFactor = (nFactor + pFactor + kFactor) / 3;

      // pH factor
      let pHFactor = 1.0;
      if (phValue >= 6.0 && phValue <= 7.5) {
        pHFactor = 1.0;
      } else if (phValue >= 5.5 && phValue <= 8.0) {
        pHFactor = 0.9;
      } else {
        pHFactor = 0.7;
      }

      // Weather factor
      let weatherFactor = 1.0;
      if (weatherData) {
        const temp = weatherData.temperature;
        const humidity = weatherData.humidity;
        const rainfall = weatherData.rainfall;

        if (crop === 'rice') {
          weatherFactor = temp > 25 && humidity > 70 ? 1.1 : 0.9;
        } else if (crop === 'wheat') {
          weatherFactor = temp < 25 && rainfall < 30 ? 1.1 : 0.9;
        } else if (crop === 'potato') {
          weatherFactor = temp < 30 && humidity < 80 ? 1.1 : 0.9;
        }
      }

      const finalYieldPerHectare = baseYield * soilFactor * pHFactor * weatherFactor;
      const totalYield = finalYieldPerHectare * size;

      // Quality assessment
      let quality = 'Good';
      if (soilFactor > 1.2 && pHFactor > 0.95 && weatherFactor > 1.0) {
        quality = 'Excellent';
      } else if (soilFactor < 0.8 || pHFactor < 0.8 || weatherFactor < 0.8) {
        quality = 'Fair';
      }

      const predictionResult = {
        totalYield: totalYield.toFixed(2),
        yieldPerHectare: finalYieldPerHectare.toFixed(2),
        quality,
        factors: {
          soil: (soilFactor * 100).toFixed(0),
          pH: (pHFactor * 100).toFixed(0),
          weather: (weatherFactor * 100).toFixed(0),
        },
        recommendations: [
          soilFactor < 1.0 ? 'Consider soil nutrient supplementation' : 'Maintain current soil nutrition levels',
          pHFactor < 0.9 ? 'Adjust soil pH for optimal growth' : 'pH levels are suitable',
          'Monitor weather conditions and adjust irrigation accordingly',
          'Regular pest and disease monitoring recommended',
        ],
        harvestTime: getHarvestTime(crop),
      };

      setPrediction(predictionResult);

      // Save prediction to database
      if (user?.id) {
        try {
          const predictionData = {
            farmer_id: user.id,
            type: 'yield',
            crop_type: cropType,
            input_data: {
              farmSize: size,
              nitrogen: n,
              phosphorus: p,
              potassium: k,
              pH: phValue,
              weatherData: weatherData
            },
            prediction_result: predictionResult,
            created_at: new Date().toISOString()
          };
          
          const result = await DatabaseService.savePrediction(predictionData);
          if (result.success) {
            console.log('✅ Yield prediction saved to database');
          } else {
            console.warn('⚠️ Failed to save yield prediction:', result.error);
          }
        } catch (saveError) {
          console.error('Error saving yield prediction:', saveError);
          // Don't show error to user as the prediction still worked
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate prediction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getHarvestTime = (crop) => {
    const harvestTimes = {
      wheat: '120-140 days',
      rice: '90-120 days',
      maize: '90-120 days',
      potato: '70-90 days',
      barley: '90-120 days',
      sugarcane: '10-12 months',
      cotton: '150-180 days',
    };
    return harvestTimes[crop.toLowerCase()] || '90-120 days';
  };

  const PredictionResult = ({ prediction }) => (
    <Card style={styles.predictionCard}>
      <View style={styles.predictionHeader}>
        <Ionicons name="analytics" size={32} color={theme.colors.secondary} />
        <View style={styles.predictionTitle}>
          <Text style={styles.yieldAmount}>{prediction.totalYield} tons</Text>
          <Text style={styles.yieldDetails}>
            ({prediction.yieldPerHectare} tons/hectare)
          </Text>
        </View>
      </View>

      <View style={styles.qualitySection}>
        <Text style={styles.qualityLabel}>Expected Quality:</Text>
        <Text style={[
          styles.qualityValue,
          { color: prediction.quality === 'Excellent' ? theme.colors.secondary :
                   prediction.quality === 'Good' ? theme.colors.primary : theme.colors.accent }
        ]}>
          {prediction.quality}
        </Text>
      </View>

      <View style={styles.factorsSection}>
        <Text style={styles.sectionTitle}>Contributing Factors</Text>
        <View style={styles.factorRow}>
          <Text style={styles.factorName}>Soil Nutrition:</Text>
          <Text style={styles.factorValue}>{prediction.factors.soil}%</Text>
        </View>
        <View style={styles.factorRow}>
          <Text style={styles.factorName}>pH Suitability:</Text>
          <Text style={styles.factorValue}>{prediction.factors.pH}%</Text>
        </View>
        <View style={styles.factorRow}>
          <Text style={styles.factorName}>Weather Conditions:</Text>
          <Text style={styles.factorValue}>{prediction.factors.weather}%</Text>
        </View>
      </View>

      <View style={styles.harvestSection}>
        <Text style={styles.sectionTitle}>Harvest Timeline</Text>
        <Text style={styles.harvestTime}>{prediction.harvestTime}</Text>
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
          <Text style={styles.title}>Yield Prediction</Text>
          <Text style={styles.subtitle}>
            Enter your farm and soil data to predict crop yield
          </Text>
        </View>

        <Card style={styles.inputCard}>
          <Text style={styles.cardTitle}>Farm & Crop Details</Text>
          
          <Input
            label="Crop Type"
            value={farmData.cropType}
            onChangeText={(value) => handleInputChange('cropType', value)}
            placeholder="e.g., Wheat, Rice, Maize"
          />

          <Input
            label="Farm Size (hectares)"
            value={farmData.farmSize}
            onChangeText={(value) => handleInputChange('farmSize', value)}
            keyboardType="numeric"
            placeholder="e.g., 2.5"
          />

          <Text style={styles.soilTitle}>Soil Parameters</Text>

          <Input
            label="Nitrogen (N) - mg/kg"
            value={farmData.nitrogen}
            onChangeText={(value) => handleInputChange('nitrogen', value)}
            keyboardType="numeric"
            placeholder="e.g., 45"
          />

          <Input
            label="Phosphorus (P) - mg/kg"
            value={farmData.phosphorus}
            onChangeText={(value) => handleInputChange('phosphorus', value)}
            keyboardType="numeric"
            placeholder="e.g., 30"
          />

          <Input
            label="Potassium (K) - mg/kg"
            value={farmData.potassium}
            onChangeText={(value) => handleInputChange('potassium', value)}
            keyboardType="numeric"
            placeholder="e.g., 35"
          />

          <Input
            label="Soil pH"
            value={farmData.pH}
            onChangeText={(value) => handleInputChange('pH', value)}
            keyboardType="numeric"
            placeholder="e.g., 6.5"
          />

          <Button
            title="Predict Yield"
            onPress={predictYield}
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
  soilTitle: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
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
  yieldAmount: {
    fontSize: theme.typography.heading.sizes.h1,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
  },
  yieldDetails: {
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
  harvestSection: {
    marginBottom: theme.spacing.lg,
  },
  harvestTime: {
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

export default PredictYieldScreen;
