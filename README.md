# FarmRetail - Mobile App for Farmers and Retailers

A comprehensive Expo React Native mobile application that connects farmers and retailers, providing AI-powered agricultural insights and a marketplace for fresh produce.

## Features

### For Farmers 🚜
- **Smart Dashboard**: Weather data integration with location-based insights
- **Crop Prediction**: AI-powered crop recommendations based on soil NPK values and weather conditions
- **Yield Prediction**: Estimate crop yield using soil parameters and environmental data
- **Price Prediction**: Market price forecasting with historical data analysis
- **AI Crop Quality**: Image-based crop quality analysis using machine learning
- **Profile Management**: Personal and farm information management

### For Retailers 🏪
- **Product Marketplace**: Browse fresh produce from local farmers
- **Category Filtering**: Easy navigation through vegetables, fruits, grains, and dairy
- **Search & Explore**: Advanced search and filtering capabilities
- **Farmer Profiles**: Connect directly with trusted farmers
- **Shopping Cart**: Seamless ordering experience
- **Quality Ratings**: Transparent farmer and product ratings

## Technology Stack

- **Framework**: Expo React Native
- **Navigation**: React Navigation v7
- **State Management**: React Context API
- **Storage**: AsyncStorage
- **Location Services**: Expo Location
- **Camera Integration**: Expo Camera & Image Picker
- **UI Components**: Custom components with consistent design system
- **Animations**: React Native Reanimated & Animatable

## Design System

The app follows a comprehensive design system based on the provided specifications:

### Color Palette
- **Primary**: #2E7D32 (Forest Green)
- **Secondary**: #66BB6A (Light Green)
- **Accent**: #FFC107 (Amber)
- **Background**: #FFFFFF (White) / #F6F6F6 (Muted)

### Typography
- **Headings**: 600 weight, multiple sizes (h1: 24px, h2: 20px, h3: 18px)
- **Body**: 400 weight, 16px with 1.5 line height
- **Labels**: 500 weight, 14px

### Components
- **Cards**: 12px border radius with subtle shadows
- **Buttons**: 8px border radius with consistent padding
- **Navigation**: Bottom tabs with icon + label style

## Installation & Setup

1. **Clone the repository**
   ```bash
   cd /path/to/your/project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on specific platforms**
   ```bash
   npm run android  # For Android
   npm run ios      # For iOS
   npm run web      # For Web
   ```

## Project Structure

```
FarmRetailApp/
├── App.js                 # Main app component
├── theme/                 # Design system and styling
│   ├── colors.js
│   ├── typography.js
│   ├── spacing.js
│   └── index.js
├── context/               # React Context providers
│   ├── AuthContext.js     # User authentication
│   └── LocationContext.js # Location and weather services
├── navigation/            # Navigation configuration
│   ├── AppNavigator.js    # Main navigator
│   ├── FarmerNavigator.js # Farmer-specific navigation
│   └── RetailerNavigator.js # Retailer-specific navigation
├── screens/               # Screen components
│   ├── auth/              # Authentication screens
│   ├── farmer/            # Farmer-specific screens
│   └── retailer/          # Retailer-specific screens
├── components/            # Reusable components
│   └── common/            # Common UI components
└── assets/                # Images and static assets
```

## Key Features Implementation

### Authentication System
- Role-based authentication (Farmer/Retailer)
- Persistent login with AsyncStorage
- User profile management

### Location & Weather Integration
- GPS location access
- Mock weather data integration (ready for real API)
- Location-based crop recommendations

### AI-Powered Predictions
- **Crop Prediction**: Soil NPK analysis with weather correlation
- **Yield Estimation**: Multi-factor yield calculation
- **Price Forecasting**: Market trend analysis with seasonal factors
- **Quality Analysis**: Image-based crop quality assessment

### Responsive Design
- Mobile-first approach
- Consistent spacing and typography
- Card-based layout system
- Smooth animations and transitions

## Permissions Required

### iOS
- Location access for weather data
- Camera access for crop analysis
- Photo library access for image selection

### Android
- ACCESS_FINE_LOCATION
- ACCESS_COARSE_LOCATION
- CAMERA
- READ_EXTERNAL_STORAGE
- WRITE_EXTERNAL_STORAGE

## Future Enhancements

1. **Real Weather API Integration**: Connect to services like OpenWeatherMap
2. **Advanced AI Models**: Implement actual machine learning models
3. **Payment Integration**: Add payment processing for retailers
4. **Push Notifications**: Real-time updates and alerts
5. **Offline Support**: Cached data for offline usage
6. **Multi-language Support**: Localization for different regions

## Contributing

This app was built as a comprehensive solution for connecting farmers and retailers through technology. The codebase is structured for easy maintenance and feature additions.

## License

This project is developed for hackathon purposes and educational use.
