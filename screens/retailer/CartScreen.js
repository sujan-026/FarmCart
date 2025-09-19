import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { retailerAPI } from '../../lib/supabase';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const CartScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (user) {
      loadCartItems();
    }
  }, [user]);

  const loadCartItems = async () => {
    try {
      setLoading(true);
      const { data, error } = await retailerAPI.getCartItems(user.id);
      if (error) throw error;
      
      setCartItems(data || []);
    } catch (error) {
      console.error('Error loading cart items:', error);
      Alert.alert('Error', 'Failed to load cart items');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }

    try {
      setUpdating(true);
      const item = cartItems.find(item => item.id === itemId);
      const newTotalPrice = item.unit_price * newQuantity;

      const { error } = await retailerAPI.updateCartItem(itemId, {
        quantity: newQuantity,
        total_price: newTotalPrice,
      });

      if (error) throw error;

      // Update local state
      setCartItems(prevItems =>
        prevItems.map(item =>
          item.id === itemId
            ? { ...item, quantity: newQuantity, total_price: newTotalPrice }
            : item
        )
      );
    } catch (error) {
      console.error('Error updating quantity:', error);
      Alert.alert('Error', 'Failed to update quantity');
    } finally {
      setUpdating(false);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      setUpdating(true);
      const { error } = await retailerAPI.removeFromCart(itemId);
      if (error) throw error;

      // Update local state
      setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));
      Alert.alert('Success', 'Item removed from cart');
    } catch (error) {
      console.error('Error removing item:', error);
      Alert.alert('Error', 'Failed to remove item');
    } finally {
      setUpdating(false);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + item.total_price, 0);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Error', 'Your cart is empty');
      return;
    }

    // TODO: Navigate to checkout screen
    Alert.alert('Checkout', 'Checkout functionality will be implemented soon!');
  };

  const CartItem = ({ item }) => (
    <Card style={styles.cartItem}>
      <View style={styles.itemHeader}>
        <Text style={styles.productName}>{item.products?.name}</Text>
        <TouchableOpacity
          onPress={() => removeFromCart(item.id)}
          style={styles.removeButton}
        >
          <Ionicons name="close" size={20} color={theme.colors.error} />
        </TouchableOpacity>
      </View>

      <View style={styles.itemDetails}>
        <Text style={styles.farmerName}>
          By {item.products?.farmer_profiles?.farm_name || 'Unknown Farmer'}
        </Text>
        <Text style={styles.unitPrice}>₹{item.unit_price}/{item.products?.unit}</Text>
      </View>

      <View style={styles.itemFooter}>
        <View style={styles.quantityControls}>
          <TouchableOpacity
            onPress={() => updateQuantity(item.id, item.quantity - 1)}
            style={styles.quantityButton}
            disabled={updating}
          >
            <Ionicons name="remove" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
          
          <Text style={styles.quantity}>{item.quantity}</Text>
          
          <TouchableOpacity
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
            style={styles.quantityButton}
            disabled={updating}
          >
            <Ionicons name="add" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.totalPrice}>₹{item.total_price.toFixed(2)}</Text>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading cart...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={80} color={theme.colors.textMuted} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Browse products and add them to your cart
          </Text>
          <Button
            title="Explore Products"
            onPress={() => navigation.navigate('Explore')}
            style={styles.exploreButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Shopping Cart</Text>
        <Text style={styles.itemCount}>{cartItems.length} items</Text>
      </View>

      <FlatList
        data={cartItems}
        renderItem={({ item }) => <CartItem item={item} />}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.cartList}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.footer}>
        <View style={styles.totalSection}>
          <Text style={styles.totalLabel}>Total Amount:</Text>
          <Text style={styles.totalAmount}>₹{calculateTotal().toFixed(2)}</Text>
        </View>
        
        <Button
          title="Proceed to Checkout"
          onPress={handleCheckout}
          style={styles.checkoutButton}
          loading={updating}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundMuted,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  emptySubtitle: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  exploreButton: {
    paddingHorizontal: theme.spacing.xl,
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
  itemCount: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  cartList: {
    paddingHorizontal: theme.spacing.md,
  },
  cartItem: {
    marginBottom: theme.spacing.md,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  productName: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  removeButton: {
    padding: theme.spacing.xs,
  },
  itemDetails: {
    marginBottom: theme.spacing.md,
  },
  farmerName: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  unitPrice: {
    fontSize: theme.typography.body.size,
    color: theme.colors.primary,
    fontWeight: theme.typography.label.fontWeight,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.small,
  },
  quantityButton: {
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.backgroundLight,
  },
  quantity: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    fontSize: theme.typography.body.size,
    fontWeight: theme.typography.label.fontWeight,
    color: theme.colors.textPrimary,
    minWidth: 60,
    textAlign: 'center',
  },
  totalPrice: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.primary,
  },
  footer: {
    backgroundColor: theme.colors.backgroundLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  totalLabel: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
  },
  totalAmount: {
    fontSize: theme.typography.heading.sizes.h1,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.primary,
  },
  checkoutButton: {
    paddingVertical: theme.spacing.md,
  },
});

export default CartScreen;