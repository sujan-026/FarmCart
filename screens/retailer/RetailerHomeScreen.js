import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { retailerAPI, commonAPI } from '../../lib/supabase';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const RetailerHomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [featuredFarmers, setFeaturedFarmers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadCategories(),
        loadRecentProducts(),
        loadFeaturedFarmers(),
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const { data, error } = await commonAPI.getCategories();
      if (error) throw error;
      
      const categoriesWithAll = [
        { id: 'all', name: 'All', icon: 'grid-outline' },
        ...data.map(cat => ({
          id: cat.slug,
          name: cat.name,
          icon: cat.icon || 'pricetag-outline',
        })),
      ];
      setCategories(categoriesWithAll);
    } catch (error) {
      console.error('Error loading categories:', error);
      // Fallback categories
      setCategories([
        { id: 'all', name: 'All', icon: 'grid-outline' },
        { id: 'vegetables', name: 'Vegetables', icon: 'leaf-outline' },
        { id: 'fruits', name: 'Fruits', icon: 'nutrition-outline' },
        { id: 'grains', name: 'Grains', icon: 'library-outline' },
      ]);
    }
  };

  const loadRecentProducts = async () => {
    try {
      const { data, error } = await retailerAPI.getProducts({ 
        limit: 4 
      });
      if (error) throw error;
      
      const products = data.map(product => ({
        id: product.id,
        name: product.name,
        price: product.price_per_unit,
        unit: product.unit,
        farmer: product.farmer_profiles?.farm_name || 'Unknown Farmer',
        rating: product.rating || 0,
        image: getProductEmoji(product.name, product.categories?.slug),
        category: product.categories?.slug || 'other',
        location: `${product.farmer_profiles?.city || ''}, ${product.farmer_profiles?.state || ''}`.trim().replace(/^,\s*/, ''),
        quality: product.quality,
        farmer_id: product.farmer_profiles?.user_id,
      }));
      
      setRecentProducts(products);
    } catch (error) {
      console.error('Error loading products:', error);
      setRecentProducts([]);
    }
  };

  const loadFeaturedFarmers = async () => {
    try {
      // Get farmers with highest ratings
      const { data, error } = await commonAPI.getNearbyFarmers(
        28.6139, // Default Delhi coordinates
        77.2090,
        100 // 100km radius
      );
      
      if (error) throw error;
      
      const farmers = data.slice(0, 3).map(farmer => ({
        id: farmer.farmer_id,
        name: farmer.name,
        rating: farmer.rating || 0,
        products: 0, // TODO: Get actual product count
        location: farmer.farm_name || 'Local Farm',
        speciality: farmer.specialization?.join(', ') || 'Mixed Farming',
        avatar: '👨‍🌾',
      }));
      
      setFeaturedFarmers(farmers);
    } catch (error) {
      console.error('Error loading farmers:', error);
      setFeaturedFarmers([]);
    }
  };

  const getProductEmoji = (productName, category) => {
    const name = productName.toLowerCase();
    if (name.includes('tomato')) return '🍅';
    if (name.includes('rice')) return '🌾';
    if (name.includes('orange')) return '🍊';
    if (name.includes('potato')) return '🥔';
    if (name.includes('apple')) return '🍎';
    if (name.includes('wheat')) return '🌾';
    
    // Fallback by category
    switch (category) {
      case 'vegetables': return '🥬';
      case 'fruits': return '🍎';
      case 'grains': return '🌾';
      case 'dairy': return '🥛';
      default: return '🌱';
    }
  };

  const filteredProducts = selectedCategory === 'all' 
    ? recentProducts 
    : recentProducts.filter(product => product.category === selectedCategory);

  const handleAddToCart = async (product) => {
    try {
      if (!user) return;
      
      const cartItem = {
        retailer_id: user.id,
        product_id: product.id,
        quantity: 1,
        unit_price: product.price,
        total_price: product.price,
      };

      const { error } = await retailerAPI.addToCart(cartItem);
      if (error) throw error;
      
      Alert.alert('Success', 'Product added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      Alert.alert('Error', 'Failed to add product to cart');
    }
  };

  const CategoryCard = ({ category, isSelected, onPress }) => (
    <TouchableOpacity
      style={[
        styles.categoryCard,
        isSelected && styles.selectedCategoryCard,
      ]}
      onPress={onPress}
    >
      <Ionicons 
        name={category.icon} 
        size={24} 
        color={isSelected ? theme.colors.white : theme.colors.primary} 
      />
      <Text style={[
        styles.categoryText,
        isSelected && styles.selectedCategoryText,
      ]}>
        {category.name}
      </Text>
    </TouchableOpacity>
  );

  const ProductCard = ({ product }) => (
    <Card 
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { product })}
    >
      <View style={styles.productHeader}>
        <Text style={styles.productEmoji}>{product.image}</Text>
        <View style={styles.qualityBadge}>
          <Text style={styles.qualityText}>{product.quality}</Text>
        </View>
      </View>
      
      <Text style={styles.productName}>{product.name}</Text>
      <Text style={styles.productPrice}>₹{product.price}/{product.unit}</Text>
      
      <View style={styles.productFooter}>
        <View style={styles.farmerInfo}>
          <Ionicons name="person-outline" size={14} color={theme.colors.textMuted} />
          <Text style={styles.farmerName}>{product.farmer}</Text>
        </View>
        <View style={styles.ratingInfo}>
          <Ionicons name="star" size={14} color={theme.colors.accent} />
          <Text style={styles.ratingText}>{product.rating}</Text>
        </View>
      </View>
      
      <View style={styles.locationInfo}>
        <Ionicons name="location-outline" size={14} color={theme.colors.textMuted} />
        <Text style={styles.locationText}>{product.location}</Text>
      </View>

      <Button
        title="Add to Cart"
        onPress={() => handleAddToCart(product)}
        style={styles.addToCartButton}
        variant="success"
      />
    </Card>
  );

  const FarmerCard = ({ farmer }) => (
    <Card 
      style={styles.farmerCard}
      onPress={() => navigation.navigate('Farmers', { selectedFarmer: farmer })}
    >
      <View style={styles.farmerHeader}>
        <Text style={styles.farmerAvatar}>{farmer.avatar}</Text>
        <View style={styles.farmerDetails}>
          <Text style={styles.farmerName}>{farmer.name}</Text>
          <Text style={styles.farmerSpeciality}>{farmer.speciality}</Text>
          <Text style={styles.farmerLocation}>{farmer.location}</Text>
        </View>
      </View>
      
      <View style={styles.farmerStats}>
        <View style={styles.statItem}>
          <Ionicons name="star" size={16} color={theme.colors.accent} />
          <Text style={styles.statText}>{farmer.rating}</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="basket-outline" size={16} color={theme.colors.primary} />
          <Text style={styles.statText}>{farmer.products} items</Text>
        </View>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.welcomeSection}>
            <Text style={styles.greeting}>Hello, {user?.name}! 👋</Text>
            <Text style={styles.subtitle}>Find fresh produce from local farmers</Text>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={24} color={theme.colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchSection}>
          <TouchableOpacity style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color={theme.colors.textMuted} />
            <Text style={styles.searchPlaceholder}>Search products, farmers...</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                isSelected={selectedCategory === category.id}
                onPress={() => setSelectedCategory(category.id)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.productsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Listings</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={filteredProducts}
            renderItem={({ item }) => <ProductCard product={item} />}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.productRow}
            scrollEnabled={false}
          />
        </View>

        <View style={styles.farmersSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Farmers</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Farmers')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.farmersContainer}
          >
            {featuredFarmers.map((farmer) => (
              <FarmerCard key={farmer.id} farmer={farmer} />
            ))}
          </ScrollView>
        </View>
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
    paddingVertical: theme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  welcomeSection: {
    flex: 1,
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
  notificationButton: {
    padding: theme.spacing.sm,
  },
  searchSection: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.medium,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    ...theme.shadows.card,
  },
  searchPlaceholder: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textMuted,
    marginLeft: theme.spacing.sm,
  },
  categoriesSection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  categoriesContainer: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  categoryCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.medium,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    minWidth: 80,
    ...theme.shadows.card,
  },
  selectedCategoryCard: {
    backgroundColor: theme.colors.primary,
  },
  categoryText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
    fontWeight: theme.typography.label.fontWeight,
  },
  selectedCategoryText: {
    color: theme.colors.white,
  },
  productsSection: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  viewAllText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.primary,
    fontWeight: theme.typography.label.fontWeight,
  },
  productRow: {
    justifyContent: 'space-between',
  },
  productCard: {
    flex: 0.48,
    marginBottom: theme.spacing.md,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  productEmoji: {
    fontSize: 40,
  },
  qualityBadge: {
    backgroundColor: theme.colors.backgroundSuccess,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.small,
  },
  qualityText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.primary,
    fontWeight: theme.typography.label.fontWeight,
  },
  productName: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  productPrice: {
    fontSize: theme.typography.body.size,
    color: theme.colors.primary,
    fontWeight: theme.typography.label.fontWeight,
    marginBottom: theme.spacing.sm,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  farmerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  farmerName: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textMuted,
    marginLeft: theme.spacing.xs,
  },
  ratingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textMuted,
    marginLeft: theme.spacing.xs,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  locationText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textMuted,
    marginLeft: theme.spacing.xs,
  },
  addToCartButton: {
    paddingVertical: theme.spacing.sm,
  },
  farmersSection: {
    marginBottom: theme.spacing.lg,
  },
  farmersContainer: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.md,
  },
  farmerCard: {
    width: 200,
  },
  farmerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  farmerAvatar: {
    fontSize: 40,
    marginRight: theme.spacing.sm,
  },
  farmerDetails: {
    flex: 1,
  },
  farmerSpeciality: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
  },
  farmerLocation: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textMuted,
  },
  farmerStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  loadingText: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
});

export default RetailerHomeScreen;
