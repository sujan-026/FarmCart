import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Use environment variables with validation
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Validation checks
if (!supabaseUrl || supabaseUrl === 'https://your-project-ref.supabase.co') {
  console.error('❌ EXPO_PUBLIC_SUPABASE_URL is not set or using placeholder value');
  console.log('Please set your Supabase URL in .env file');
}

if (!supabaseAnonKey || supabaseAnonKey === 'your-anon-key-here') {
  console.error('❌ EXPO_PUBLIC_SUPABASE_ANON_KEY is not set or using placeholder value');
  console.log('Please set your Supabase anon key in .env file');
}

// Use fallback URLs for development
const finalSupabaseUrl = supabaseUrl && supabaseUrl !== 'https://your-project-ref.supabase.co' 
  ? supabaseUrl 
  : 'https://placeholder.supabase.co';
const finalSupabaseAnonKey = supabaseAnonKey && supabaseAnonKey !== 'your-anon-key-here'
  ? supabaseAnonKey
  : 'placeholder-key';

export const supabase = createClient(finalSupabaseUrl, finalSupabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Authentication functions
export const authAPI = {
  // Sign up user
  signUp: async (email, password, userData) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData, // { name, role, phone }
      },
    });
    return { data, error };
  },

  // Sign in user
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  // Sign out user
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Get current user
  getCurrentUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  },

  // Update user profile
  updateProfile: async (updates) => {
    const { data, error } = await supabase.auth.updateUser({
      data: updates,
    });
    return { data, error };
  },
};

// Farmer-specific functions
export const farmerAPI = {
  // Create farmer profile
  createProfile: async (profileData) => {
    const { data, error } = await supabase
      .from('farmer_profiles')
      .insert(profileData)
      .select()
      .single();
    return { data, error };
  },

  // Get farmer profile
  getProfile: async (userId) => {
    const { data, error } = await supabase
      .from('farmer_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    return { data, error };
  },

  // Update farmer profile
  updateProfile: async (userId, updates) => {
    const { data, error } = await supabase
      .from('farmer_profiles')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();
    return { data, error };
  },

  // Add soil data
  addSoilData: async (soilData) => {
    const { data, error } = await supabase
      .from('soil_data')
      .insert(soilData)
      .select()
      .single();
    return { data, error };
  },

  // Get latest soil data
  getLatestSoilData: async (farmerId) => {
    const { data, error } = await supabase
      .from('soil_data')
      .select('*')
      .eq('farmer_id', farmerId)
      .order('test_date', { ascending: false })
      .limit(1)
      .single();
    return { data, error };
  },

  // Save prediction
  savePrediction: async (predictionData) => {
    const { data, error } = await supabase
      .from('predictions')
      .insert(predictionData)
      .select()
      .single();
    return { data, error };
  },

  // Get farmer predictions
  getPredictions: async (farmerId, type = null) => {
    let query = supabase
      .from('predictions')
      .select('*')
      .eq('farmer_id', farmerId)
      .order('created_at', { ascending: false });

    if (type) {
      query = query.eq('prediction_type', type);
    }

    const { data, error } = await query;
    return { data, error };
  },

  // Save crop quality analysis
  saveCropQualityAnalysis: async (analysisData) => {
    const { data, error } = await supabase
      .from('crop_quality_analyses')
      .insert(analysisData)
      .select()
      .single();
    return { data, error };
  },

  // Add product
  addProduct: async (productData) => {
    const { data, error } = await supabase
      .from('products')
      .insert(productData)
      .select()
      .single();
    return { data, error };
  },

  // Get farmer products
  getProducts: async (farmerId) => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories(name, slug)
      `)
      .eq('farmer_id', farmerId)
      .order('created_at', { ascending: false });
    return { data, error };
  },
};

// Retailer-specific functions
export const retailerAPI = {
  // Create retailer profile
  createProfile: async (profileData) => {
    const { data, error } = await supabase
      .from('retailer_profiles')
      .insert(profileData)
      .select()
      .single();
    return { data, error };
  },

  // Get retailer profile
  getProfile: async (userId) => {
    const { data, error } = await supabase
      .from('retailer_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    return { data, error };
  },

  // Update retailer profile
  updateProfile: async (userId, updates) => {
    const { data, error } = await supabase
      .from('retailer_profiles')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();
    return { data, error };
  },

  // Get all products
  getProducts: async (filters = {}) => {
    let query = supabase
      .from('products')
      .select(`
        *,
        farmer_profiles!inner(farm_name, rating, city, state),
        categories(name, slug)
      `)
      .eq('is_active', true);

    // Apply filters
    if (filters.category) {
      query = query.eq('categories.slug', filters.category);
    }
    
    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%, farmer_profiles.farm_name.ilike.%${filters.search}%`);
    }

    if (filters.quality) {
      query = query.eq('quality', filters.quality);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    return { data, error };
  },

  // Get product by ID
  getProduct: async (productId) => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        farmer_profiles(farm_name, rating, city, state, user_id),
        categories(name, slug),
        reviews(rating, review_text, created_at)
      `)
      .eq('id', productId)
      .single();
    return { data, error };
  },

  // Add to cart
  addToCart: async (cartItem) => {
    const { data, error } = await supabase
      .from('cart_items')
      .insert(cartItem)
      .select()
      .single();
    return { data, error };
  },

  // Get cart items
  getCartItems: async (retailerId) => {
    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        *,
        products(name, price_per_unit, unit, farmer_profiles(farm_name))
      `)
      .eq('retailer_id', retailerId)
      .order('added_at', { ascending: false });
    return { data, error };
  },

  // Update cart item
  updateCartItem: async (itemId, updates) => {
    const { data, error } = await supabase
      .from('cart_items')
      .update(updates)
      .eq('id', itemId)
      .select()
      .single();
    return { data, error };
  },

  // Remove from cart
  removeFromCart: async (itemId) => {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId);
    return { error };
  },

  // Create order
  createOrder: async (orderData) => {
    const { data, error } = await supabase
      .from('orders')
      .insert(orderData)
      .select()
      .single();
    return { data, error };
  },

  // Get retailer orders
  getOrders: async (retailerId) => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        farmer_profiles(farm_name, user_id),
        order_items(*)
      `)
      .eq('retailer_id', retailerId)
      .order('created_at', { ascending: false });
    return { data, error };
  },
};

// Common functions
export const commonAPI = {
  // Get categories
  getCategories: async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');
    return { data, error };
  },

  // Get weather data for location
  getWeatherData: async (lat, lng) => {
    const { data, error } = await supabase
      .from('weather_data')
      .select('*')
      .order('recorded_at', { ascending: false })
      .limit(1);
    return { data, error };
  },

  // Save weather data
  saveWeatherData: async (weatherData) => {
    const { data, error } = await supabase
      .from('weather_data')
      .insert(weatherData)
      .select()
      .single();
    return { data, error };
  },

  // Get nearby farmers
  getNearbyFarmers: async (lat, lng, radiusKm = 50) => {
    const { data, error } = await supabase
      .rpc('get_nearby_farmers', {
        lat,
        lng,
        radius_km: radiusKm,
      });
    return { data, error };
  },

  // Add review
  addReview: async (reviewData) => {
    const { data, error } = await supabase
      .from('reviews')
      .insert(reviewData)
      .select()
      .single();
    return { data, error };
  },

  // Get reviews for user/product
  getReviews: async (reviewedId, productId = null) => {
    let query = supabase
      .from('reviews')
      .select(`
        *,
        users!reviewer_id(name)
      `)
      .eq('reviewed_id', reviewedId);

    if (productId) {
      query = query.eq('product_id', productId);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    return { data, error };
  },

  // Send message
  sendMessage: async (messageData) => {
    const { data, error } = await supabase
      .from('messages')
      .insert(messageData)
      .select()
      .single();
    return { data, error };
  },

  // Get messages between users
  getMessages: async (senderId, receiverId) => {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${senderId},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${senderId})`)
      .order('created_at', { ascending: true });
    return { data, error };
  },

  // Get notifications
  getNotifications: async (userId) => {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Mark notification as read
  markNotificationRead: async (notificationId) => {
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', notificationId);
    return { data, error };
  },

  // Upload file to storage
  uploadFile: async (bucket, fileName, file) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file);
    return { data, error };
  },

  // Get file URL
  getFileUrl: async (bucket, fileName) => {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);
    return data.publicUrl;
  },

  // Get market prices for crop
  getMarketPrices: async (cropType, days = 30) => {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    const { data, error } = await supabase
      .from('market_prices')
      .select('*')
      .eq('crop_type', cropType)
      .gte('date', fromDate.toISOString().split('T')[0])
      .order('date', { ascending: false });
    return { data, error };
  },
};

// Real-time subscriptions
export const subscriptions = {
  // Subscribe to new orders for farmer
  subscribeToOrders: (farmerId, callback) => {
    return supabase
      .channel('farmer-orders')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'orders',
        filter: `farmer_id=eq.${farmerId}`,
      }, callback)
      .subscribe();
  },

  // Subscribe to messages
  subscribeToMessages: (userId, callback) => {
    return supabase
      .channel('user-messages')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `receiver_id=eq.${userId}`,
      }, callback)
      .subscribe();
  },

  // Subscribe to notifications
  subscribeToNotifications: (userId, callback) => {
    return supabase
      .channel('user-notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      }, callback)
      .subscribe();
  },

  // Unsubscribe from channel
  unsubscribe: (subscription) => {
    return supabase.removeChannel(subscription);
  },
};
