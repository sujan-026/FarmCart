import { supabase } from '../lib/supabase';

// Sample data to seed the database for testing
export const sampleData = {
  categories: [
    { name: 'Vegetables', slug: 'vegetables', icon: 'leaf-outline' },
    { name: 'Fruits', slug: 'fruits', icon: 'nutrition-outline' },
    { name: 'Grains', slug: 'grains', icon: 'library-outline' },
    { name: 'Dairy', slug: 'dairy', icon: 'wine-outline' },
    { name: 'Herbs', slug: 'herbs', icon: 'flower-outline' },
  ],

  farmers: [
    {
      id: '11111111-1111-1111-1111-111111111111',
      email: 'raj.kumar@farmretail.com',
      name: 'Raj Kumar',
      role: 'farmer',
      phone: '+91-9876543210',
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      email: 'suresh.patel@farmretail.com',
      name: 'Suresh Patel',
      role: 'farmer',
      phone: '+91-9876543211',
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      email: 'mohit.singh@farmretail.com',
      name: 'Mohit Singh',
      role: 'farmer',
      phone: '+91-9876543212',
    },
  ],

  farmerProfiles: [
    {
      user_id: '11111111-1111-1111-1111-111111111111',
      farm_name: 'Green Valley Farm',
      farm_size: 5.5,
      city: 'Ludhiana',
      state: 'Punjab',
      experience_years: 10,
      specialization: ['vegetables', 'grains'],
      rating: 4.8,
    },
    {
      user_id: '22222222-2222-2222-2222-222222222222',
      farm_name: 'Organic Fields',
      farm_size: 8.2,
      city: 'Rohtak',
      state: 'Haryana',
      experience_years: 15,
      specialization: ['grains', 'organic'],
      rating: 4.9,
    },
    {
      user_id: '33333333-3333-3333-3333-333333333333',
      farm_name: 'Fresh Harvest Farm',
      farm_size: 6.0,
      city: 'Nashik',
      state: 'Maharashtra',
      experience_years: 8,
      specialization: ['fruits', 'vegetables'],
      rating: 4.7,
    },
  ],

  retailers: [
    {
      id: '44444444-4444-4444-4444-444444444444',
      email: 'retailer@freshmart.com',
      name: 'Fresh Mart Store',
      role: 'retailer',
      phone: '+91-9876543213',
    },
  ],

  retailerProfiles: [
    {
      user_id: '44444444-4444-4444-4444-444444444444',
      business_name: 'Fresh Mart',
      business_type: 'grocery',
      city: 'Mumbai',
      state: 'Maharashtra',
      rating: 4.5,
    },
  ],
};

// Function to seed sample data
export const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Seed categories (if they don't exist)
    const { data: existingCategories } = await supabase
      .from('categories')
      .select('slug');

    if (!existingCategories || existingCategories.length === 0) {
      console.log('📂 Seeding categories...');
      const { error: categoriesError } = await supabase
        .from('categories')
        .insert(sampleData.categories);

      if (categoriesError) {
        console.error('Error seeding categories:', categoriesError);
      } else {
        console.log('✅ Categories seeded successfully');
      }
    }

    // Seed sample farmers (for testing without registration)
    const { data: existingFarmers } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'farmer');

    if (!existingFarmers || existingFarmers.length === 0) {
      console.log('👨‍🌾 Seeding sample farmers...');
      
      // Insert farmers
      const { error: farmersError } = await supabase
        .from('users')
        .insert(sampleData.farmers);

      if (farmersError) {
        console.error('Error seeding farmers:', farmersError);
      } else {
        console.log('✅ Sample farmers seeded successfully');

        // Insert farmer profiles
        const { error: profilesError } = await supabase
          .from('farmer_profiles')
          .insert(sampleData.farmerProfiles);

        if (profilesError) {
          console.error('Error seeding farmer profiles:', profilesError);
        } else {
          console.log('✅ Farmer profiles seeded successfully');
        }
      }
    }

    // Seed sample retailer
    const { data: existingRetailers } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'retailer');

    if (!existingRetailers || existingRetailers.length === 0) {
      console.log('🏪 Seeding sample retailer...');
      
      const { error: retailerError } = await supabase
        .from('users')
        .insert(sampleData.retailers);

      if (retailerError) {
        console.error('Error seeding retailer:', retailerError);
      } else {
        const { error: retailerProfileError } = await supabase
          .from('retailer_profiles')
          .insert(sampleData.retailerProfiles);

        if (retailerProfileError) {
          console.error('Error seeding retailer profile:', retailerProfileError);
        } else {
          console.log('✅ Sample retailer seeded successfully');
        }
      }
    }

    // Get category IDs for products
    const { data: categories } = await supabase
      .from('categories')
      .select('id, slug');

    if (categories && categories.length > 0) {
      // Seed sample products
      console.log('🥬 Seeding sample products...');
      
      const vegetablesCat = categories.find(c => c.slug === 'vegetables')?.id;
      const fruitsCat = categories.find(c => c.slug === 'fruits')?.id;
      const grainsCat = categories.find(c => c.slug === 'grains')?.id;

      const sampleProducts = [
        {
          farmer_id: '11111111-1111-1111-1111-111111111111',
          category_id: vegetablesCat,
          name: 'Fresh Tomatoes',
          description: 'Premium quality tomatoes grown organically',
          price_per_unit: 45.00,
          unit: 'kg',
          available_quantity: 150,
          quality: 'premium',
          is_organic: true,
          is_featured: true,
        },
        {
          farmer_id: '22222222-2222-2222-2222-222222222222',
          category_id: grainsCat,
          name: 'Organic Rice',
          description: 'High-quality basmati rice grown without chemicals',
          price_per_unit: 85.00,
          unit: 'kg',
          available_quantity: 200,
          quality: 'organic',
          is_organic: true,
          is_featured: true,
        },
        {
          farmer_id: '33333333-3333-3333-3333-333333333333',
          category_id: fruitsCat,
          name: 'Sweet Oranges',
          description: 'Juicy and sweet oranges perfect for fresh juice',
          price_per_unit: 60.00,
          unit: 'kg',
          available_quantity: 80,
          quality: 'good',
          is_featured: true,
        },
        {
          farmer_id: '11111111-1111-1111-1111-111111111111',
          category_id: vegetablesCat,
          name: 'Fresh Potatoes',
          description: 'Farm-fresh potatoes perfect for cooking',
          price_per_unit: 25.00,
          unit: 'kg',
          available_quantity: 300,
          quality: 'premium',
        },
      ];

      const { error: productsError } = await supabase
        .from('products')
        .insert(sampleProducts);

      if (productsError) {
        console.error('Error seeding products:', productsError);
      } else {
        console.log('✅ Sample products seeded successfully');
      }
    }

    console.log('🎉 Database seeding completed!');
    return { success: true };

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    return { success: false, error };
  }
};

// Helper function to clear all data (for testing)
export const clearDatabase = async () => {
  try {
    console.log('🧹 Clearing database...');
    
    // Clear in reverse order of dependencies
    await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('cart_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('farmer_profiles').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('retailer_profiles').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('users').delete().neq('id', '00000000-0000-0000-0000-000000000001');
    await supabase.from('categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    
    console.log('✅ Database cleared successfully');
    return { success: true };
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    return { success: false, error };
  }
};
