import DatabaseInitializer from './databaseInit';
import DatabaseService from '../services/DatabaseService';

/**
 * Comprehensive Database Testing Utility
 * Run this to test all database integrations
 */
export const runDatabaseTests = async () => {
  console.log('🧪 Starting comprehensive database tests...\n');

  const testResults = {
    connection: false,
    schema: false,
    authentication: false,
    farmer_features: false,
    retailer_features: false,
    ai_predictions: false,
    location_services: false,
    file_storage: false,
    real_time: false,
    overall: false,
  };

  try {
    // 1. Test Database Connection
    console.log('1️⃣ Testing database connection...');
    const healthCheck = await DatabaseService.healthCheck();
    testResults.connection = healthCheck.success;
    console.log(healthCheck.success ? '✅ Database connection: PASSED' : '❌ Database connection: FAILED');

    // 2. Test Schema Validation
    console.log('\n2️⃣ Testing database schema...');
    const schemaValidation = await DatabaseInitializer.validateDatabaseSchema();
    testResults.schema = schemaValidation.valid;
    console.log(schemaValidation.valid ? '✅ Database schema: PASSED' : '❌ Database schema: FAILED');
    if (!schemaValidation.valid) {
      console.log('Missing tables:', schemaValidation.missingTables);
    }

    // 3. Test Categories (Basic Data)
    console.log('\n3️⃣ Testing basic data operations...');
    const categoriesResult = await DatabaseService.getCategories();
    const hasCategories = categoriesResult.success && categoriesResult.data?.length > 0;
    console.log(hasCategories ? '✅ Categories data: PASSED' : '❌ Categories data: FAILED');

    // 4. Test Weather Data (Location Services)
    console.log('\n4️⃣ Testing location services...');
    const weatherResult = await DatabaseService.getWeatherData(28.6139, 77.2090);
    testResults.location_services = weatherResult.success;
    console.log(weatherResult.success ? '✅ Location services: PASSED' : '❌ Location services: FAILED');

    // 5. Test Market Prices
    console.log('\n5️⃣ Testing market data...');
    const marketResult = await DatabaseService.getMarketPrices('wheat', 30);
    const hasMarketData = marketResult.success;
    console.log(hasMarketData ? '✅ Market data: PASSED' : '❌ Market data: FAILED');

    // 6. Test File Storage (if configured)
    console.log('\n6️⃣ Testing file storage...');
    try {
      // Just test if the storage client is available
      const { supabase } = await import('../lib/supabase');
      const storageAvailable = !!supabase.storage;
      testResults.file_storage = storageAvailable;
      console.log(storageAvailable ? '✅ File storage: AVAILABLE' : '❌ File storage: NOT CONFIGURED');
    } catch (error) {
      testResults.file_storage = false;
      console.log('❌ File storage: ERROR -', error.message);
    }

    // 7. Test Real-time Subscriptions
    console.log('\n7️⃣ Testing real-time capabilities...');
    const realtimeTest = await DatabaseInitializer.setupRealTimeSubscriptions();
    testResults.real_time = realtimeTest.success;
    console.log(realtimeTest.success ? '✅ Real-time: PASSED' : '❌ Real-time: FAILED');

    // Calculate overall score
    const passedTests = Object.values(testResults).filter(Boolean).length - 1; // -1 for overall
    const totalTests = Object.keys(testResults).length - 1; // -1 for overall
    const overallScore = (passedTests / totalTests) * 100;
    testResults.overall = overallScore >= 80; // 80% pass rate required

    console.log('\n📊 TEST SUMMARY');
    console.log('================');
    console.log(`Overall Score: ${overallScore.toFixed(1)}% (${passedTests}/${totalTests} tests passed)`);
    console.log(`Status: ${testResults.overall ? '✅ READY FOR PRODUCTION' : '⚠️ NEEDS ATTENTION'}`);

    console.log('\n📋 Detailed Results:');
    Object.entries(testResults).forEach(([test, passed]) => {
      if (test !== 'overall') {
        console.log(`  ${passed ? '✅' : '❌'} ${test.replace(/_/g, ' ').toUpperCase()}`);
      }
    });

    return {
      success: testResults.overall,
      score: overallScore,
      results: testResults,
      passedTests,
      totalTests,
    };

  } catch (error) {
    console.error('\n❌ Database testing failed:', error);
    return {
      success: false,
      error: error.message,
      results: testResults,
    };
  }
};

/**
 * Quick connection test
 */
export const quickConnectionTest = async () => {
  console.log('🔍 Quick connection test...');
  
  try {
    const healthCheck = await DatabaseService.healthCheck();
    const categoriesCheck = await DatabaseService.getCategories();
    
    const isHealthy = healthCheck.success;
    const hasData = categoriesCheck.success && categoriesCheck.data?.length > 0;
    
    console.log(`Connection: ${isHealthy ? '✅' : '❌'}`);
    console.log(`Data: ${hasData ? '✅' : '❌'}`);
    
    return {
      connected: isHealthy,
      hasData,
      ready: isHealthy && hasData,
    };
  } catch (error) {
    console.error('❌ Quick test failed:', error);
    return {
      connected: false,
      hasData: false,
      ready: false,
      error: error.message,
    };
  }
};

/**
 * Test user operations (requires authentication)
 */
export const testUserOperations = async (user) => {
  if (!user) {
    console.log('⚠️ No user provided for user operations test');
    return { success: false, error: 'Authentication required' };
  }

  console.log(`🧪 Testing user operations for: ${user.name} (${user.role})`);

  try {
    const tests = [];

    if (user.role === 'farmer') {
      // Test farmer operations
      const soilDataTest = await DatabaseService.getLatestSoilData(user.id);
      tests.push({ name: 'Soil Data Access', success: soilDataTest.success });

      const predictionsTest = await DatabaseService.getPredictions(user.id);
      tests.push({ name: 'Predictions Access', success: predictionsTest.success });

      const productsTest = await DatabaseService.getFarmerProducts(user.id);
      tests.push({ name: 'Products Access', success: productsTest.success });

    } else if (user.role === 'retailer') {
      // Test retailer operations
      const cartTest = await DatabaseService.getCartItems(user.id);
      tests.push({ name: 'Cart Access', success: cartTest.success });

      const ordersTest = await DatabaseService.getRetailerOrders(user.id);
      tests.push({ name: 'Orders Access', success: ordersTest.success });

      const productsTest = await DatabaseService.getAllProducts();
      tests.push({ name: 'Products Browsing', success: productsTest.success });
    }

    // Common tests
    const notificationsTest = await DatabaseService.getNotifications(user.id);
    tests.push({ name: 'Notifications Access', success: notificationsTest.success });

    const passedTests = tests.filter(test => test.success).length;
    const totalTests = tests.length;
    const score = (passedTests / totalTests) * 100;

    console.log(`\n📊 User Operations Score: ${score.toFixed(1)}% (${passedTests}/${totalTests})`);
    tests.forEach(test => {
      console.log(`  ${test.success ? '✅' : '❌'} ${test.name}`);
    });

    return {
      success: score >= 80,
      score,
      tests,
      passedTests,
      totalTests,
    };

  } catch (error) {
    console.error('❌ User operations test failed:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Initialize and test everything
 */
export const initializeAndTest = async () => {
  console.log('🚀 Initializing database and running tests...\n');

  try {
    // Initialize database
    const initResult = await DatabaseInitializer.initializeDatabase();
    if (!initResult.success) {
      throw new Error(`Initialization failed: ${initResult.error}`);
    }

    // Run comprehensive tests
    const testResult = await runDatabaseTests();
    
    return {
      initialized: initResult.success,
      tested: testResult.success,
      score: testResult.score,
      ready: initResult.success && testResult.success,
    };

  } catch (error) {
    console.error('❌ Initialize and test failed:', error);
    return {
      initialized: false,
      tested: false,
      ready: false,
      error: error.message,
    };
  }
};

export default {
  runDatabaseTests,
  quickConnectionTest,
  testUserOperations,
  initializeAndTest,
};
