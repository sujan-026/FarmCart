import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import DatabaseService from '../../services/DatabaseService';

const CropQualityScreen = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const { user } = useAuth();

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permission is required to take photos');
      return false;
    }
    return true;
  };

  const requestGalleryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Gallery permission is required to select photos');
      return false;
    }
    return true;
  };

  const takePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
      setAnalysis(null);
    }
  };

  const selectFromGallery = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
      setAnalysis(null);
    }
  };

  const showImagePickerOptions = () => {
    Alert.alert(
      'Select Image',
      'Choose an option to add crop image',
      [
        { text: 'Camera', onPress: takePhoto },
        { text: 'Gallery', onPress: selectFromGallery },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const analyzeCropQuality = async () => {
    if (!selectedImage) {
      Alert.alert('Error', 'Please select an image first');
      return;
    }

    setLoading(true);
    try {
      // Simulate AI analysis (in production, this would call an AI service)
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Mock analysis results
      const mockAnalysis = {
        overallQuality: 'Good',
        confidence: 87,
        healthScore: 82,
        issues: [
          { type: 'Leaf Spot', severity: 'Mild', confidence: 75 },
          { type: 'Nutrient Deficiency', severity: 'Minor', confidence: 68 },
        ],
        recommendations: [
          'Apply fungicide to treat leaf spot disease',
          'Increase nitrogen fertilizer application',
          'Improve drainage to prevent fungal growth',
          'Monitor crop regularly for disease progression',
        ],
        metrics: {
          leafColor: 'Healthy Green',
          leafSize: 'Normal',
          stemThickness: 'Good',
          fruitDevelopment: 'On Track',
          pestDamage: 'Minimal',
        },
        estimatedYield: 'Above Average',
        marketValue: 'Premium Grade',
      };

      setAnalysis(mockAnalysis);

      // Save analysis to database
      if (user?.id && selectedImage) {
        try {
          const analysisData = {
            farmer_id: user.id,
            image_uri: selectedImage.uri,
            image_size: selectedImage.fileSize || 0, // Use fileSize instead of size
            image_width: selectedImage.width || 0,
            image_height: selectedImage.height || 0,
            analysis_result: mockAnalysis,
            created_at: new Date().toISOString()
          };
          
          const result = await DatabaseService.saveCropQualityAnalysis(analysisData);
          if (result.success) {
            console.log('✅ Crop quality analysis saved to database');
          } else {
            console.warn('⚠️ Failed to save crop quality analysis:', result.error);
          }
        } catch (saveError) {
          console.error('Error saving crop quality analysis:', saveError);
          // Don't show error to user as the analysis still worked
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to analyze image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const QualityScore = ({ score, label }) => (
    <View style={styles.scoreContainer}>
      <View style={[styles.scoreCircle, { borderColor: getScoreColor(score) }]}>
        <Text style={[styles.scoreText, { color: getScoreColor(score) }]}>{score}</Text>
      </View>
      <Text style={styles.scoreLabel}>{label}</Text>
    </View>
  );

  const getScoreColor = (score) => {
    if (score >= 80) return theme.colors.secondary;
    if (score >= 60) return theme.colors.accent;
    return '#FF5252';
  };

  const getQualityColor = (quality) => {
    switch (quality.toLowerCase()) {
      case 'excellent': return theme.colors.secondary;
      case 'good': return theme.colors.primary;
      case 'fair': return theme.colors.accent;
      case 'poor': return '#FF5252';
      default: return theme.colors.textPrimary;
    }
  };

  const AnalysisResult = ({ analysis }) => (
    <Card style={styles.analysisCard}>
      <View style={styles.analysisHeader}>
        <Ionicons name="checkmark-circle" size={32} color={theme.colors.secondary} />
        <View style={styles.analysisTitle}>
          <Text style={[styles.qualityText, { color: getQualityColor(analysis.overallQuality) }]}>
            {analysis.overallQuality} Quality
          </Text>
          <Text style={styles.confidenceText}>
            Confidence: {analysis.confidence}%
          </Text>
        </View>
      </View>

      <View style={styles.scoresSection}>
        <QualityScore score={analysis.confidence} label="AI Confidence" />
        <QualityScore score={analysis.healthScore} label="Health Score" />
      </View>

      {analysis.issues.length > 0 && (
        <View style={styles.issuesSection}>
          <Text style={styles.sectionTitle}>Detected Issues</Text>
          {analysis.issues.map((issue, index) => (
            <View key={index} style={styles.issueRow}>
              <View style={styles.issueInfo}>
                <Text style={styles.issueType}>{issue.type}</Text>
                <Text style={styles.issueSeverity}>Severity: {issue.severity}</Text>
              </View>
              <Text style={styles.issueConfidence}>{issue.confidence}%</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.metricsSection}>
        <Text style={styles.sectionTitle}>Crop Metrics</Text>
        {Object.entries(analysis.metrics).map(([key, value]) => (
          <View key={key} style={styles.metricRow}>
            <Text style={styles.metricName}>
              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:
            </Text>
            <Text style={styles.metricValue}>{value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.estimatesSection}>
        <View style={styles.estimateRow}>
          <Text style={styles.estimateLabel}>Estimated Yield:</Text>
          <Text style={styles.estimateValue}>{analysis.estimatedYield}</Text>
        </View>
        <View style={styles.estimateRow}>
          <Text style={styles.estimateLabel}>Market Value:</Text>
          <Text style={styles.estimateValue}>{analysis.marketValue}</Text>
        </View>
      </View>

      <View style={styles.recommendationsSection}>
        <Text style={styles.sectionTitle}>AI Recommendations</Text>
        {analysis.recommendations.map((rec, index) => (
          <Text key={index} style={styles.recommendation}>• {rec}</Text>
        ))}
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Crop Quality Analysis</Text>
          <Text style={styles.subtitle}>
            Take a photo of your crop to get AI-powered quality analysis
          </Text>
        </View>

        <Card style={styles.imageCard}>
          {selectedImage ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: selectedImage.uri }} style={styles.cropImage} />
              <TouchableOpacity
                style={styles.changeImageButton}
                onPress={showImagePickerOptions}
              >
                <Ionicons name="camera" size={20} color={theme.colors.white} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.imagePlaceholder}
              onPress={showImagePickerOptions}
            >
              <Ionicons name="camera-outline" size={64} color={theme.colors.textMuted} />
              <Text style={styles.placeholderText}>Tap to add crop image</Text>
            </TouchableOpacity>
          )}

          {selectedImage && (
            <Button
              title="Analyze Crop Quality"
              onPress={analyzeCropQuality}
              loading={loading}
              style={styles.analyzeButton}
            />
          )}
        </Card>

        {analysis && <AnalysisResult analysis={analysis} />}

        <Card style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <Ionicons name="information-circle" size={24} color={theme.colors.primary} />
            <Text style={styles.tipsTitle}>Photography Tips</Text>
          </View>
          <Text style={styles.tipsText}>
            • Take photos in good natural light{'\n'}
            • Include leaves, stems, and fruits if visible{'\n'}
            • Avoid blurry or dark images{'\n'}
            • Show any visible issues or damage{'\n'}
            • Take multiple angles for better analysis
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
  imageCard: {
    marginBottom: theme.spacing.lg,
    alignItems: 'center',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: theme.spacing.md,
  },
  cropImage: {
    width: 300,
    height: 225,
    borderRadius: theme.borderRadius.medium,
  },
  changeImageButton: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholder: {
    width: 300,
    height: 225,
    borderRadius: theme.borderRadius.medium,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  placeholderText: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.sm,
  },
  analyzeButton: {
    width: '100%',
  },
  analysisCard: {
    marginBottom: theme.spacing.lg,
    backgroundColor: theme.colors.backgroundSuccess,
  },
  analysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  analysisTitle: {
    marginLeft: theme.spacing.md,
  },
  qualityText: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
  },
  confidenceText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
  },
  scoresSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.lg,
  },
  scoreContainer: {
    alignItems: 'center',
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.backgroundLight,
  },
  scoreText: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
  },
  scoreLabel: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  issuesSection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  issueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.backgroundLight,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.small,
    marginBottom: theme.spacing.xs,
  },
  issueInfo: {
    flex: 1,
  },
  issueType: {
    fontSize: theme.typography.body.size,
    fontWeight: theme.typography.label.fontWeight,
    color: theme.colors.textPrimary,
  },
  issueSeverity: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
  },
  issueConfidence: {
    fontSize: theme.typography.label.size,
    color: theme.colors.accent,
    fontWeight: theme.typography.label.fontWeight,
  },
  metricsSection: {
    marginBottom: theme.spacing.lg,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  metricName: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  metricValue: {
    fontSize: theme.typography.body.size,
    fontWeight: theme.typography.label.fontWeight,
    color: theme.colors.textPrimary,
  },
  estimatesSection: {
    backgroundColor: theme.colors.backgroundLight,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.small,
    marginBottom: theme.spacing.lg,
  },
  estimateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  estimateLabel: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  estimateValue: {
    fontSize: theme.typography.body.size,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.primary,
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
  tipsCard: {
    backgroundColor: theme.colors.backgroundLight,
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

export default CropQualityScreen;
