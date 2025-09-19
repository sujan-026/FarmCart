import { supabase, farmerAPI, retailerAPI, commonAPI } from '../lib/supabase';

class DatabaseService {
  // User Management
  static async createUser(userData) {
    try {
      const { data, error } = await supabase
        .from('users')
        .insert(userData)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error creating user:', error);
      return { success: false, error: error.message };
    }
  }

  static async getUserById(userId) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching user:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateUser(userId, updates) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating user:', error);
      return { success: false, error: error.message };
    }
  }

  // Farmer Profile Management
  static async createFarmerProfile(profileData) {
    try {
      const { data, error } = await farmerAPI.createProfile(profileData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error creating farmer profile:', error);
      return { success: false, error: error.message };
    }
  }

  static async getFarmerProfile(userId) {
    try {
      const { data, error } = await farmerAPI.getProfile(userId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching farmer profile:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateFarmerProfile(userId, updates) {
    try {
      const { data, error } = await farmerAPI.updateProfile(userId, updates);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating farmer profile:', error);
      return { success: false, error: error.message };
    }
  }

  // Retailer Profile Management
  static async createRetailerProfile(profileData) {
    try {
      const { data, error } = await retailerAPI.createProfile(profileData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error creating retailer profile:', error);
      return { success: false, error: error.message };
    }
  }

  static async getRetailerProfile(userId) {
    try {
      const { data, error } = await retailerAPI.getProfile(userId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching retailer profile:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateRetailerProfile(userId, updates) {
    try {
      const { data, error } = await retailerAPI.updateProfile(userId, updates);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating retailer profile:', error);
      return { success: false, error: error.message };
    }
  }

  // Product Management
  static async addProduct(productData) {
    try {
      const { data, error } = await farmerAPI.addProduct(productData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error adding product:', error);
      return { success: false, error: error.message };
    }
  }

  static async getFarmerProducts(farmerId) {
    try {
      const { data, error } = await farmerAPI.getProducts(farmerId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching farmer products:', error);
      return { success: false, error: error.message };
    }
  }

  static async getAllProducts(filters = {}) {
    try {
      const { data, error } = await retailerAPI.getProducts(filters);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching products:', error);
      return { success: false, error: error.message };
    }
  }

  static async getProductById(productId) {
    try {
      const { data, error } = await retailerAPI.getProduct(productId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching product:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateProduct(productId, updates) {
    try {
      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', productId)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating product:', error);
      return { success: false, error: error.message };
    }
  }

  static async deleteProduct(productId) {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error deleting product:', error);
      return { success: false, error: error.message };
    }
  }

  // Soil Data Management
  static async addSoilData(soilData) {
    try {
      const { data, error } = await farmerAPI.addSoilData(soilData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error adding soil data:', error);
      return { success: false, error: error.message };
    }
  }

  static async getLatestSoilData(farmerId) {
    try {
      const { data, error } = await farmerAPI.getLatestSoilData(farmerId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching soil data:', error);
      return { success: false, error: error.message };
    }
  }

  static async getAllSoilData(farmerId) {
    try {
      const { data, error } = await supabase
        .from('soil_data')
        .select('*')
        .eq('farmer_id', farmerId)
        .order('test_date', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching all soil data:', error);
      return { success: false, error: error.message };
    }
  }

  // Weather Data Management
  static async getWeatherData(lat, lng) {
    try {
      const { data, error } = await commonAPI.getWeatherData(lat, lng);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching weather data:', error);
      return { success: false, error: error.message };
    }
  }

  static async saveWeatherData(weatherData) {
    try {
      const { data, error } = await commonAPI.saveWeatherData(weatherData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error saving weather data:', error);
      return { success: false, error: error.message };
    }
  }

  // Predictions Management
  static async savePrediction(predictionData) {
    try {
      const { data, error } = await farmerAPI.savePrediction(predictionData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error saving prediction:', error);
      return { success: false, error: error.message };
    }
  }

  static async getPredictions(farmerId, type = null) {
    try {
      const { data, error } = await farmerAPI.getPredictions(farmerId, type);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching predictions:', error);
      return { success: false, error: error.message };
    }
  }

  static async updatePredictionAccuracy(predictionId, isAccurate) {
    try {
      const { data, error } = await supabase
        .from('predictions')
        .update({ is_accurate: isAccurate })
        .eq('id', predictionId)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating prediction accuracy:', error);
      return { success: false, error: error.message };
    }
  }

  // Crop Quality Analysis
  static async saveCropQualityAnalysis(analysisData) {
    try {
      const { data, error } = await farmerAPI.saveCropQualityAnalysis(analysisData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error saving crop quality analysis:', error);
      return { success: false, error: error.message };
    }
  }

  static async getCropQualityAnalyses(farmerId) {
    try {
      const { data, error } = await supabase
        .from('crop_quality_analyses')
        .select('*')
        .eq('farmer_id', farmerId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching crop quality analyses:', error);
      return { success: false, error: error.message };
    }
  }

  // Cart Management
  static async addToCart(cartItem) {
    try {
      const { data, error } = await retailerAPI.addToCart(cartItem);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error adding to cart:', error);
      return { success: false, error: error.message };
    }
  }

  static async getCartItems(retailerId) {
    try {
      const { data, error } = await retailerAPI.getCartItems(retailerId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching cart items:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateCartItem(itemId, updates) {
    try {
      const { data, error } = await retailerAPI.updateCartItem(itemId, updates);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating cart item:', error);
      return { success: false, error: error.message };
    }
  }

  static async removeFromCart(itemId) {
    try {
      const { error } = await retailerAPI.removeFromCart(itemId);
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error removing from cart:', error);
      return { success: false, error: error.message };
    }
  }

  static async clearCart(retailerId) {
    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('retailer_id', retailerId);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error clearing cart:', error);
      return { success: false, error: error.message };
    }
  }

  // Order Management
  static async createOrder(orderData) {
    try {
      const { data, error } = await retailerAPI.createOrder(orderData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error creating order:', error);
      return { success: false, error: error.message };
    }
  }

  static async getRetailerOrders(retailerId) {
    try {
      const { data, error } = await retailerAPI.getOrders(retailerId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching retailer orders:', error);
      return { success: false, error: error.message };
    }
  }

  static async getFarmerOrders(farmerId) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          retailer_profiles(business_name, user_id),
          order_items(*)
        `)
        .eq('farmer_id', farmerId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching farmer orders:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateOrderStatus(orderId, status) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating order status:', error);
      return { success: false, error: error.message };
    }
  }

  static async addOrderItems(orderItems) {
    try {
      const { data, error } = await supabase
        .from('order_items')
        .insert(orderItems)
        .select();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error adding order items:', error);
      return { success: false, error: error.message };
    }
  }

  // Review Management
  static async addReview(reviewData) {
    try {
      const { data, error } = await commonAPI.addReview(reviewData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error adding review:', error);
      return { success: false, error: error.message };
    }
  }

  static async getReviews(reviewedId, productId = null) {
    try {
      const { data, error } = await commonAPI.getReviews(reviewedId, productId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return { success: false, error: error.message };
    }
  }

  // Message Management
  static async sendMessage(messageData) {
    try {
      const { data, error } = await commonAPI.sendMessage(messageData);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error sending message:', error);
      return { success: false, error: error.message };
    }
  }

  static async getMessages(senderId, receiverId) {
    try {
      const { data, error } = await commonAPI.getMessages(senderId, receiverId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching messages:', error);
      return { success: false, error: error.message };
    }
  }

  static async markMessageAsRead(messageId) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('id', messageId)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error marking message as read:', error);
      return { success: false, error: error.message };
    }
  }

  // Notification Management
  static async getNotifications(userId) {
    try {
      const { data, error } = await commonAPI.getNotifications(userId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return { success: false, error: error.message };
    }
  }

  static async markNotificationRead(notificationId) {
    try {
      const { data, error } = await commonAPI.markNotificationRead(notificationId);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return { success: false, error: error.message };
    }
  }

  static async createNotification(notificationData) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .insert(notificationData)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error creating notification:', error);
      return { success: false, error: error.message };
    }
  }

  // Market Price Management
  static async getMarketPrices(cropType, days = 30) {
    try {
      const { data, error } = await commonAPI.getMarketPrices(cropType, days);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching market prices:', error);
      return { success: false, error: error.message };
    }
  }

  static async addMarketPrice(priceData) {
    try {
      const { data, error } = await supabase
        .from('market_prices')
        .insert(priceData)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error adding market price:', error);
      return { success: false, error: error.message };
    }
  }

  // Categories Management
  static async getCategories() {
    try {
      const { data, error } = await commonAPI.getCategories();
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching categories:', error);
      return { success: false, error: error.message };
    }
  }

  // Nearby Farmers
  static async getNearbyFarmers(lat, lng, radiusKm = 50) {
    try {
      const { data, error } = await commonAPI.getNearbyFarmers(lat, lng, radiusKm);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching nearby farmers:', error);
      return { success: false, error: error.message };
    }
  }

  // File Upload
  static async uploadFile(bucket, fileName, file) {
    try {
      const { data, error } = await commonAPI.uploadFile(bucket, fileName, file);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error uploading file:', error);
      return { success: false, error: error.message };
    }
  }

  static async getFileUrl(bucket, fileName) {
    try {
      const url = await commonAPI.getFileUrl(bucket, fileName);
      return { success: true, data: url };
    } catch (error) {
      console.error('Error getting file URL:', error);
      return { success: false, error: error.message };
    }
  }

  // Database Health Check
  static async healthCheck() {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .limit(1);
      
      if (error) throw error;
      return { success: true, message: 'Database connection healthy' };
    } catch (error) {
      console.error('Database health check failed:', error);
      return { success: false, error: error.message };
    }
  }

  // Analytics
  static async getDashboardStats(userId, role) {
    try {
      let stats = {};
      
      if (role === 'farmer') {
        // Get farmer-specific stats
        const [productsResult, ordersResult, predictionsResult] = await Promise.all([
          this.getFarmerProducts(userId),
          this.getFarmerOrders(userId),
          this.getPredictions(userId)
        ]);
        
        stats = {
          totalProducts: productsResult.data?.length || 0,
          totalOrders: ordersResult.data?.length || 0,
          totalPredictions: predictionsResult.data?.length || 0,
          totalRevenue: ordersResult.data?.reduce((sum, order) => sum + parseFloat(order.final_amount || 0), 0) || 0,
        };
      } else if (role === 'retailer') {
        // Get retailer-specific stats
        const [ordersResult, cartResult] = await Promise.all([
          this.getRetailerOrders(userId),
          this.getCartItems(userId)
        ]);
        
        stats = {
          totalOrders: ordersResult.data?.length || 0,
          cartItems: cartResult.data?.length || 0,
          totalSpent: ordersResult.data?.reduce((sum, order) => sum + parseFloat(order.final_amount || 0), 0) || 0,
        };
      }
      
      return { success: true, data: stats };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      return { success: false, error: error.message };
    }
  }
}

export default DatabaseService;
