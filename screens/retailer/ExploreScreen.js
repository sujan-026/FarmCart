import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  FlatList,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { retailerAPI, commonAPI } from '../../lib/supabase';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const ExploreScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [filters, setFilters] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      searchProducts();
    } else {
      loadProducts();
    }
  }, [selectedFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadFilters(),
        loadProducts(),
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFilters = async () => {
    try {
      const { data, error } = await commonAPI.getCategories();
      if (error) throw error;
      
      const filtersData = [
        { id: 'all', name: 'All' },
        ...data.map(cat => ({
          id: cat.slug,
          name: cat.name,
        })),
        { id: 'organic', name: 'Organic' },
      ];
      setFilters(filtersData);
    } catch (error) {
      console.error('Error loading filters:', error);
      // Fallback filters
      setFilters([
        { id: 'all', name: 'All' },
        { id: 'vegetables', name: 'Vegetables' },
        { id: 'fruits', name: 'Fruits' },
        { id: 'grains', name: 'Grains' },
        { id: 'organic', name: 'Organic' },
      ]);
    }
  };

  const loadProducts = async () => {
    try {
      const filters = selectedFilter === 'all' ? {} : 
                     selectedFilter === 'organic' ? { quality: 'organic' } :
                     { category: selectedFilter };

      const { data, error } = await retailerAPI.getProducts(filters);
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
        stock: product.available_quantity,
      }));
      
      setProducts(products);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    }
  };

  const searchProducts = async () => {
    try {
      setRefreshing(true);
      const filters = {
        search: searchQuery,
        ...(selectedFilter !== 'all' && selectedFilter !== 'organic' ? { category: selectedFilter } : {}),
        ...(selectedFilter === 'organic' ? { quality: 'organic' } : {}),
      };

      const { data, error } = await retailerAPI.getProducts(filters);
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
        stock: product.available_quantity,
      }));
      
      setProducts(products);
    } catch (error) {
      console.error('Error searching products:', error);
    } finally {
      setRefreshing(false);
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

  const handleSearch = () => {
    if (searchQuery.trim()) {
      searchProducts();
    } else {
      loadProducts();
    }
  };

  const filteredProducts = products;

  const FilterChip = ({ filter, isSelected, onPress }) => (
    <TouchableOpacity
      style={[
        styles.filterChip,
        isSelected && styles.selectedFilterChip,
      ]}
      onPress={onPress}
    >
      <Text style={[
        styles.filterText,
        isSelected && styles.selectedFilterText,
      ]}>
        {filter.name}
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
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productPrice}>₹{product.price}/{product.unit}</Text>
          <Text style={styles.stockText}>{product.stock} kg available</Text>
        </View>
      </View>
      
      <View style={styles.productDetails}>
        <View style={styles.farmerInfo}>
          <Ionicons name="person-outline" size={16} color={theme.colors.textMuted} />
          <Text style={styles.farmerName}>{product.farmer}</Text>
        </View>
        <View style={styles.locationInfo}>
          <Ionicons name="location-outline" size={16} color={theme.colors.textMuted} />
          <Text style={styles.locationText}>{product.location}</Text>
        </View>
      </View>

      <View style={styles.productFooter}>
        <View style={styles.qualityRating}>
          <View style={styles.qualityBadge}>
            <Text style={styles.qualityText}>{product.quality}</Text>
          </View>
          <View style={styles.ratingInfo}>
            <Ionicons name="star" size={16} color={theme.colors.accent} />
            <Text style={styles.ratingText}>{product.rating}</Text>
          </View>
        </View>
        <Button
          title="Add to Cart"
          onPress={() => handleAddToCart(product)}
          style={styles.addButton}
          variant="success"
        />
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore Products</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={theme.colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products, farmers..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            placeholderTextColor={theme.colors.textMuted}
          />
        </View>
      </View>

      <View style={styles.filtersSection}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {filters.map((filter) => (
            <FilterChip
              key={filter.id}
              filter={filter}
              isSelected={selectedFilter === filter.id}
              onPress={() => setSelectedFilter(filter.id)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.resultsSection}>
        <Text style={styles.resultsText}>
          {filteredProducts.length} products found
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={({ item }) => <ProductCard product={item} />}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.productsList}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={loadData}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundMuted,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.heading.sizes.h1,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
  },
  filterButton: {
    padding: theme.spacing.sm,
  },
  searchSection: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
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
  searchInput: {
    flex: 1,
    fontSize: theme.typography.body.size,
    color: theme.colors.textPrimary,
    marginLeft: theme.spacing.sm,
  },
  filtersSection: {
    marginBottom: theme.spacing.md,
  },
  filtersContainer: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  filterChip: {
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.medium,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selectedFilterChip: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.label.fontWeight,
  },
  selectedFilterText: {
    color: theme.colors.white,
  },
  resultsSection: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  resultsText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
  },
  productsList: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  productCard: {
    marginBottom: theme.spacing.md,
  },
  productHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  productEmoji: {
    fontSize: 50,
    marginRight: theme.spacing.md,
  },
  productInfo: {
    flex: 1,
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
    marginBottom: theme.spacing.xs,
  },
  stockText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textMuted,
  },
  productDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  farmerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  farmerName: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qualityRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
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
  ratingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  addButton: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  loadingText: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
});

export default ExploreScreen;
