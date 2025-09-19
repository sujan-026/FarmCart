import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import { farmerAPI, commonAPI } from '../../lib/supabase';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const AddProductScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { location } = useLocation();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  
  const [productData, setProductData] = useState({
    name: '',
    description: '',
    category_id: '',
    price_per_unit: '',
    unit: 'kg',
    available_quantity: '',
    minimum_order: '1',
    quality: 'good',
    harvest_date: '',
    expiry_date: '',
    is_organic: false,
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const { data, error } = await commonAPI.getCategories();
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setProductData(prev => ({ ...prev, [field]: value }));
  };

  const pickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        aspect: [1, 1],
      });

      if (!result.canceled && result.assets) {
        setSelectedImages(result.assets);
      }
    } catch (error) {
      console.error('Error picking images:', error);
      Alert.alert('Error', 'Failed to pick images');
    }
  };

  const validateForm = () => {
    const { name, price_per_unit, available_quantity, category_id } = productData;
    
    if (!name.trim()) {
      Alert.alert('Error', 'Product name is required');
      return false;
    }
    
    if (!price_per_unit || isNaN(parseFloat(price_per_unit))) {
      Alert.alert('Error', 'Valid price is required');
      return false;
    }
    
    if (!available_quantity || isNaN(parseFloat(available_quantity))) {
      Alert.alert('Error', 'Valid quantity is required');
      return false;
    }
    
    if (!category_id) {
      Alert.alert('Error', 'Please select a category');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      
      // Upload images if any
      const imageUrls = [];
      for (const image of selectedImages) {
        try {
          const fileName = `products/${user.id}/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
          const { data: uploadData, error: uploadError } = await commonAPI.uploadFile(
            'product-images',
            fileName,
            image
          );
          
          if (!uploadError) {
            const imageUrl = await commonAPI.getFileUrl('product-images', fileName);
            imageUrls.push(imageUrl);
          }
        } catch (uploadError) {
          console.error('Error uploading image:', uploadError);
        }
      }
      
      // Prepare product data
      const productInsertData = {
        ...productData,
        farmer_id: user.id,
        price_per_unit: parseFloat(productData.price_per_unit),
        available_quantity: parseFloat(productData.available_quantity),
        minimum_order: parseFloat(productData.minimum_order),
        images: imageUrls,
        location: location ? `POINT(${location.coords.longitude} ${location.coords.latitude})` : null,
      };
      
      const { data, error } = await farmerAPI.addProduct(productInsertData);
      
      if (error) throw error;
      
      Alert.alert(
        'Success',
        'Product added successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error adding product:', error);
      Alert.alert('Error', 'Failed to add product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const qualityOptions = ['poor', 'fair', 'good', 'excellent', 'premium', 'organic'];
  const unitOptions = ['kg', 'ton', 'piece', 'dozen', 'liter'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Add Product</Text>
        </View>

        <Card style={styles.formCard}>
          <Input
            label="Product Name"
            value={productData.name}
            onChangeText={(value) => handleInputChange('name', value)}
            placeholder="Enter product name"
          />

          <Input
            label="Description"
            value={productData.description}
            onChangeText={(value) => handleInputChange('description', value)}
            placeholder="Describe your product"
            multiline
            numberOfLines={3}
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryChip,
                    productData.category_id === category.id && styles.selectedCategoryChip,
                  ]}
                  onPress={() => handleInputChange('category_id', category.id)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      productData.category_id === category.id && styles.selectedCategoryChipText,
                    ]}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Price per Unit"
                value={productData.price_per_unit}
                onChangeText={(value) => handleInputChange('price_per_unit', value)}
                placeholder="0.00"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.halfWidth}>
              <View style={styles.pickerContainer}>
                <Text style={styles.label}>Unit</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {unitOptions.map((unit) => (
                    <TouchableOpacity
                      key={unit}
                      style={[
                        styles.unitChip,
                        productData.unit === unit && styles.selectedUnitChip,
                      ]}
                      onPress={() => handleInputChange('unit', unit)}
                    >
                      <Text
                        style={[
                          styles.unitChipText,
                          productData.unit === unit && styles.selectedUnitChipText,
                        ]}
                      >
                        {unit}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Available Quantity"
                value={productData.available_quantity}
                onChangeText={(value) => handleInputChange('available_quantity', value)}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Minimum Order"
                value={productData.minimum_order}
                onChangeText={(value) => handleInputChange('minimum_order', value)}
                placeholder="1"
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Quality</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {qualityOptions.map((quality) => (
                <TouchableOpacity
                  key={quality}
                  style={[
                    styles.qualityChip,
                    productData.quality === quality && styles.selectedQualityChip,
                  ]}
                  onPress={() => handleInputChange('quality', quality)}
                >
                  <Text
                    style={[
                      styles.qualityChipText,
                      productData.quality === quality && styles.selectedQualityChipText,
                    ]}
                  >
                    {quality.charAt(0).toUpperCase() + quality.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Harvest Date"
                value={productData.harvest_date}
                onChangeText={(value) => handleInputChange('harvest_date', value)}
                placeholder="YYYY-MM-DD"
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Expiry Date"
                value={productData.expiry_date}
                onChangeText={(value) => handleInputChange('expiry_date', value)}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.organicToggle}
            onPress={() => handleInputChange('is_organic', !productData.is_organic)}
          >
            <Ionicons
              name={productData.is_organic ? 'checkbox' : 'checkbox-outline'}
              size={24}
              color={theme.colors.primary}
            />
            <Text style={styles.organicText}>Organic Product</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.imagePickerButton} onPress={pickImages}>
            <Ionicons name="camera" size={24} color={theme.colors.primary} />
            <Text style={styles.imagePickerText}>
              {selectedImages.length > 0
                ? `${selectedImages.length} image(s) selected`
                : 'Add Product Images'}
            </Text>
          </TouchableOpacity>

          {selectedImages.length > 0 && (
            <View style={styles.imagePreview}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {selectedImages.map((image, index) => (
                  <Image key={index} source={{ uri: image.uri }} style={styles.previewImage} />
                ))}
              </ScrollView>
            </View>
          )}

          <Button
            title="Add Product"
            onPress={handleSubmit}
            loading={loading}
            style={styles.submitButton}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  backButton: {
    padding: theme.spacing.sm,
    marginRight: theme.spacing.sm,
  },
  title: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.text,
  },
  formCard: {
    margin: theme.spacing.md,
    padding: theme.spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  halfWidth: {
    flex: 0.48,
  },
  pickerContainer: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: theme.typography.body.size,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  categoryChip: {
    backgroundColor: theme.colors.backgroundMuted,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.spacing.md,
    marginRight: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selectedCategoryChip: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryChipText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption.size,
  },
  selectedCategoryChipText: {
    color: '#FFFFFF',
  },
  unitChip: {
    backgroundColor: theme.colors.backgroundMuted,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.spacing.sm,
    marginRight: theme.spacing.xs,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selectedUnitChip: {
    backgroundColor: theme.colors.secondary,
    borderColor: theme.colors.secondary,
  },
  unitChipText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption.size,
  },
  selectedUnitChipText: {
    color: '#FFFFFF',
  },
  qualityChip: {
    backgroundColor: theme.colors.backgroundMuted,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.spacing.md,
    marginRight: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selectedQualityChip: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  qualityChipText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption.size,
  },
  selectedQualityChipText: {
    color: '#FFFFFF',
  },
  organicToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  organicText: {
    marginLeft: theme.spacing.sm,
    fontSize: theme.typography.body.size,
    color: theme.colors.text,
  },
  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.backgroundMuted,
    padding: theme.spacing.lg,
    borderRadius: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    marginBottom: theme.spacing.md,
  },
  imagePickerText: {
    marginLeft: theme.spacing.sm,
    fontSize: theme.typography.body.size,
    color: theme.colors.text,
  },
  imagePreview: {
    marginBottom: theme.spacing.md,
  },
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: theme.spacing.sm,
    marginRight: theme.spacing.sm,
  },
  submitButton: {
    marginTop: theme.spacing.md,
  },
});

export default AddProductScreen;