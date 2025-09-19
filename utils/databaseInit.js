import { supabase, commonAPI } from '../lib/supabase';
import DatabaseService from '../services/DatabaseService';

/**
 * Database Initialization Utility
 * This utility helps initialize and test the database connection
 */
export class DatabaseInitializer {
  static async initializeDatabase() {
    console.log('🔄 Initializing database...');
    
    try {
      // Test database connection
      const healthCheck = await DatabaseService.healthCheck();
      if (!healthCheck.success) {
        throw new Error('Database connection failed');
      }
      console.log('✅ Database connection healthy');

      // Initialize categories if they don't exist
      await this.initializeCategories();
      
      // Initialize sample data if needed
      await this.initializeSampleData();
      
      console.log('✅ Database initialization complete');
      return { success: true };
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      return { success: false, error: error.message };
    }
  }

  static async initializeCategories() {
    try {
      const categoriesResult = await commonAPI.getCategories();
      
      if (!categoriesResult.data || categoriesResult.data.length === 0) {
        console.log('🔄 Creating default categories...');
        
        const defaultCategories = [
          {
            name: 'Vegetables',
            slug: 'vegetables',
            description: 'Fresh vegetables and greens',
            icon: 'leaf-outline',
            sort_order: 1,
          },
          {
            name: 'Fruits',
            slug: 'fruits',
            description: 'Fresh seasonal fruits',
            icon: 'nutrition-outline',
            sort_order: 2,
          },
          {
            name: 'Grains',
            slug: 'grains',
            description: 'Cereals and pulses',
            icon: 'library-outline',
            sort_order: 3,
          },
          {
            name: 'Dairy',
            slug: 'dairy',
            description: 'Milk and dairy products',
            icon: 'wine-outline',
            sort_order: 4,
          },
          {
            name: 'Herbs',
            slug: 'herbs',
            description: 'Medicinal and cooking herbs',
            icon: 'flower-outline',
            sort_order: 5,
          },
          {
            name: 'Spices',
            slug: 'spices',
            description: 'Traditional spices',
            icon: 'sparkles-outline',
            sort_order: 6,
          },
        ];

        for (const category of defaultCategories) {
          const { error } = await supabase
            .from('categories')
            .insert(category);
          
          if (error) {
            console.warn('Warning: Could not create category:', category.name, error.message);
          }
        }
        
        console.log('✅ Default categories created');
      } else {
        console.log('✅ Categories already exist');
      }
    } catch (error) {
      console.error('❌ Error initializing categories:', error);
    }
  }

  static async initializeSampleData() {
    try {
      // Check if we have any users
      const { data: users, error } = await supabase
        .from('users')
        .select('id')
        .limit(1);

      if (error) {
        console.warn('Could not check for existing users:', error.message);
        return;
      }

      if (!users || users.length === 0) {
        console.log('ℹ️ No users found. Sample data will be created when users register.');
      } else {
        console.log('✅ Users exist, skipping sample data creation');
      }
    } catch (error) {
      console.error('❌ Error checking sample data:', error);
    }
  }

  static async createSampleMarketPrices() {
    try {
      console.log('🔄 Creating sample market prices...');
      
      const samplePrices = [
        {
          crop_type: 'wheat',
          quality: 'good',
          price_per_unit: 25.50,
          unit: 'kg',
          date: new Date().toISOString().split('T')[0],
          market_name: 'Central Mandi',
          source: 'government',
        },
        {
          crop_type: 'rice',
          quality: 'premium',
          price_per_unit: 45.00,
          unit: 'kg',
          date: new Date().toISOString().split('T')[0],
          market_name: 'Agricultural Market',
          source: 'mandi',
        },
        {
          crop_type: 'potato',
          quality: 'excellent',
          price_per_unit: 18.75,
          unit: 'kg',
          date: new Date().toISOString().split('T')[0],
          market_name: 'Wholesale Market',
          source: 'market',
        },
      ];

      for (const price of samplePrices) {
        await DatabaseService.addMarketPrice(price);
      }
      
      console.log('✅ Sample market prices created');
    } catch (error) {
      console.error('❌ Error creating sample market prices:', error);
    }
  }

  static async testDatabaseOperations() {
    console.log('🧪 Testing database operations...');
    
    const tests = [
      {
        name: 'Health Check',
        test: () => DatabaseService.healthCheck(),
      },
      {
        name: 'Get Categories',
        test: () => DatabaseService.getCategories(),
      },
      {
        name: 'Get Weather Data',
        test: () => DatabaseService.getWeatherData(28.6139, 77.2090), // Delhi coordinates
      },
    ];

    const results = [];
    
    for (const test of tests) {
      try {
        const result = await test.test();
        results.push({
          name: test.name,
          success: result.success,
          data: result.data || result.message,
          error: result.error,
        });
        console.log(`✅ ${test.name}: ${result.success ? 'PASSED' : 'FAILED'}`);
      } catch (error) {
        results.push({
          name: test.name,
          success: false,
          error: error.message,
        });
        console.log(`❌ ${test.name}: FAILED - ${error.message}`);
      }
    }

    return results;
  }

  static async validateDatabaseSchema() {
    console.log('🔍 Validating database schema...');
    
    const requiredTables = [
      'users',
      'farmer_profiles',
      'retailer_profiles',
      'products',
      'categories',
      'soil_data',
      'weather_data',
      'predictions',
      'crop_quality_analyses',
      'cart_items',
      'orders',
      'order_items',
      'reviews',
      'messages',
      'notifications',
      'market_prices',
      'user_sessions',
    ];

    const validationResults = [];

    for (const table of requiredTables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .limit(1);

        if (error) {
          validationResults.push({
            table,
            exists: false,
            error: error.message,
          });
          console.log(`❌ Table '${table}': NOT FOUND - ${error.message}`);
        } else {
          validationResults.push({
            table,
            exists: true,
            recordCount: data?.length || 0,
          });
          console.log(`✅ Table '${table}': EXISTS`);
        }
      } catch (error) {
        validationResults.push({
          table,
          exists: false,
          error: error.message,
        });
        console.log(`❌ Table '${table}': ERROR - ${error.message}`);
      }
    }

    const missingTables = validationResults.filter(result => !result.exists);
    
    if (missingTables.length > 0) {
      console.log('❌ Database schema validation failed. Missing tables:');
      missingTables.forEach(table => {
        console.log(`  - ${table.table}: ${table.error}`);
      });
      return {
        valid: false,
        missingTables: missingTables.map(t => t.table),
        results: validationResults,
      };
    } else {
      console.log('✅ Database schema validation passed');
      return {
        valid: true,
        results: validationResults,
      };
    }
  }

  static async setupRealTimeSubscriptions() {
    console.log('🔄 Setting up real-time subscriptions...');
    
    try {
      // Test real-time connection
      const testChannel = supabase
        .channel('test-connection')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'users',
        }, (payload) => {
          console.log('Real-time test event received:', payload);
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log('✅ Real-time subscriptions are working');
            // Clean up test subscription
            supabase.removeChannel(testChannel);
          } else if (status === 'CHANNEL_ERROR') {
            console.log('❌ Real-time subscription error');
          }
        });

      return { success: true };
    } catch (error) {
      console.error('❌ Error setting up real-time subscriptions:', error);
      return { success: false, error: error.message };
    }
  }

  static async getSystemStatus() {
    console.log('📊 Getting system status...');
    
    try {
      const [
        healthCheck,
        schemaValidation,
        categoriesResult,
        weatherResult,
      ] = await Promise.all([
        this.validateDatabaseSchema(),
        DatabaseService.healthCheck(),
        DatabaseService.getCategories(),
        DatabaseService.getWeatherData(28.6139, 77.2090),
      ]);

      const status = {
        database: {
          connected: healthCheck.success,
          schemaValid: schemaValidation.valid,
          missingTables: schemaValidation.missingTables || [],
        },
        data: {
          categoriesCount: categoriesResult.data?.length || 0,
          weatherDataAvailable: !!weatherResult.data && weatherResult.data.length > 0,
        },
        timestamp: new Date().toISOString(),
      };

      console.log('📊 System Status:', status);
      return status;
    } catch (error) {
      console.error('❌ Error getting system status:', error);
      return {
        database: { connected: false, error: error.message },
        timestamp: new Date().toISOString(),
      };
    }
  }
}

// Export utility functions for easy use
export const initDatabase = DatabaseInitializer.initializeDatabase;
export const testDatabase = DatabaseInitializer.testDatabaseOperations;
export const validateSchema = DatabaseInitializer.validateDatabaseSchema;
export const getSystemStatus = DatabaseInitializer.getSystemStatus;

export default DatabaseInitializer;
