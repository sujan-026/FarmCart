import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const FarmerProfileScreen = () => {
  const { user, userProfile, updateUser, updateProfile, logout } = useAuth();
  const { weatherData, location } = useLocation();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    // User table fields
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    // Farm profile fields
    farmName: userProfile?.farm_name || '',
    farmSize: userProfile?.farm_size || '',
    experienceYears: userProfile?.experience_years || '',
    specialization: userProfile?.specialization ? userProfile.specialization.join(', ') : '',
    city: userProfile?.city || '',
    state: userProfile?.state || '',
    address: userProfile?.address || '',
  });

  // Update form data when user or userProfile changes
  useEffect(() => {
    setFormData({
      // User table fields
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      // Farm profile fields
      farmName: userProfile?.farm_name || '',
      farmSize: userProfile?.farm_size || '',
      experienceYears: userProfile?.experience_years || '',
      specialization: userProfile?.specialization ? userProfile.specialization.join(', ') : '',
      city: userProfile?.city || '',
      state: userProfile?.state || '',
      address: userProfile?.address || '',
    });
  }, [user, userProfile]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      // Validate required fields
      if (!formData.name.trim()) {
        Alert.alert('Error', 'Name is required');
        return;
      }

      // Separate user data and profile data
      const userData = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
      };
      
      const profileData = {
        farm_name: formData.farmName.trim() || null,
        farm_size: formData.farmSize ? parseFloat(formData.farmSize) : null,
        experience_years: formData.experienceYears ? parseInt(formData.experienceYears) : null,
        specialization: formData.specialization ? 
          formData.specialization.split(',').map(s => s.trim()).filter(s => s.length > 0) : [],
        city: formData.city.trim() || null,
        state: formData.state.trim() || null,
        address: formData.address.trim() || null,
      };

      console.log('Updating user data:', userData);
      console.log('Updating profile data:', profileData);

      // Update user table
      await updateUser(userData);
      
      // Update farmer profile table
      await updateProfile(profileData);
      
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      console.error('Profile update error:', error);
      Alert.alert('Error', 'Failed to update profile: ' + (error.message || 'Unknown error'));
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout, style: 'destructive' },
      ]
    );
  };

  const ProfileField = ({ label, value, icon, fieldKey, editable = true, multiline = false }) => (
    <View style={styles.fieldContainer}>
      <View style={styles.fieldHeader}>
        <Ionicons name={icon} size={20} color={theme.colors.primary} />
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      {editing && editable ? (
        <Input
          value={formData[fieldKey]}
          onChangeText={(text) => handleInputChange(fieldKey, text)}
          style={styles.fieldInput}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
        />
      ) : (
        <Text style={styles.fieldValue}>{value || 'Not specified'}</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0)?.toUpperCase() || 'F'}
            </Text>
          </View>
          <Text style={styles.userName}>{user?.name || 'Farmer'}</Text>
          <Text style={styles.userRole}>🚜 Farmer</Text>
        </View>

        <Card style={styles.profileCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Personal Information</Text>
            <TouchableOpacity
              onPress={() => editing ? handleSave() : setEditing(true)}
              style={styles.editButton}
            >
              <Ionicons 
                name={editing ? 'checkmark' : 'pencil'} 
                size={20} 
                color={theme.colors.primary} 
              />
            </TouchableOpacity>
          </View>

          <ProfileField
            label="Name"
            value={formData.name}
            icon="person-outline"
            fieldKey="name"
          />
          
          <ProfileField
            label="Email"
            value={formData.email}
            icon="mail-outline"
            fieldKey="email"
            editable={false}
          />
          
          <ProfileField
            label="Phone"
            value={formData.phone}
            icon="call-outline"
            fieldKey="phone"
          />
        </Card>

        <Card style={styles.farmCard}>
          <Text style={styles.cardTitle}>Farm Information</Text>
          
          <ProfileField
            label="Farm Name"
            value={formData.farmName}
            icon="business-outline"
            fieldKey="farmName"
          />
          
          <ProfileField
            label="Farm Size (hectares)"
            value={formData.farmSize ? `${formData.farmSize} hectares` : formData.farmSize}
            icon="map-outline"
            fieldKey="farmSize"
          />
          
          <ProfileField
            label="Specialization (crops)"
            value={formData.specialization}
            icon="leaf-outline"
            fieldKey="specialization"
            multiline={true}
          />
          
          <ProfileField
            label="Experience (years)"
            value={formData.experienceYears ? `${formData.experienceYears} years` : formData.experienceYears}
            icon="time-outline"
            fieldKey="experienceYears"
          />
          
          <ProfileField
            label="City"
            value={formData.city}
            icon="location-outline"
            fieldKey="city"
          />
          
          <ProfileField
            label="State"
            value={formData.state}
            icon="flag-outline"
            fieldKey="state"
          />
          
          <ProfileField
            label="Address"
            value={formData.address}
            icon="home-outline"
            fieldKey="address"
            multiline={true}
          />
        </Card>

        {location && (
          <Card style={styles.locationCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="location" size={24} color={theme.colors.primary} />
              <Text style={styles.cardTitle}>Location & Weather</Text>
            </View>
            
            <View style={styles.locationInfo}>
              <Text style={styles.locationText}>
                Lat: {location.coords.latitude.toFixed(4)}, 
                Lng: {location.coords.longitude.toFixed(4)}
              </Text>
            </View>

            {weatherData && (
              <View style={styles.weatherInfo}>
                <View style={styles.weatherRow}>
                  <Text style={styles.weatherLabel}>Temperature:</Text>
                  <Text style={styles.weatherValue}>{weatherData.temperature.toFixed(1)}°C</Text>
                </View>
                <View style={styles.weatherRow}>
                  <Text style={styles.weatherLabel}>Humidity:</Text>
                  <Text style={styles.weatherValue}>{weatherData.humidity.toFixed(1)}%</Text>
                </View>
                <View style={styles.weatherRow}>
                  <Text style={styles.weatherLabel}>Last Updated:</Text>
                  <Text style={styles.weatherValue}>
                    {new Date(weatherData.lastUpdated).toLocaleTimeString()}
                  </Text>
                </View>
              </View>
            )}
          </Card>
        )}

        <Card style={styles.statsCard}>
          <Text style={styles.cardTitle}>Account Stats</Text>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Member Since:</Text>
            <Text style={styles.statValue}>
              {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
            </Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Farm Rating:</Text>
            <Text style={styles.statValue}>
              {userProfile?.rating ? `${userProfile.rating}/5.0` : 'No ratings yet'}
            </Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Total Sales:</Text>
            <Text style={styles.statValue}>
              ₹{userProfile?.total_sales ? userProfile.total_sales.toLocaleString() : '0'}
            </Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Total Reviews:</Text>
            <Text style={styles.statValue}>
              {userProfile?.total_reviews || 0} reviews
            </Text>
          </View>
        </Card>

        <Card style={styles.actionsCard}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="help-circle-outline" size={24} color={theme.colors.primary} />
            <Text style={styles.actionText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="settings-outline" size={24} color={theme.colors.primary} />
            <Text style={styles.actionText}>Settings</Text>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="document-text-outline" size={24} color={theme.colors.primary} />
            <Text style={styles.actionText}>Terms & Privacy</Text>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
          </TouchableOpacity>
        </Card>

        <Button
          title="Logout"
          onPress={handleLogout}
          variant="secondary"
          style={styles.logoutButton}
        />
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
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    ...theme.shadows.card,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.white,
  },
  userName: {
    fontSize: theme.typography.heading.sizes.h1,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  userRole: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  profileCard: {
    marginBottom: theme.spacing.lg,
  },
  farmCard: {
    marginBottom: theme.spacing.lg,
  },
  locationCard: {
    marginBottom: theme.spacing.lg,
  },
  statsCard: {
    marginBottom: theme.spacing.lg,
  },
  actionsCard: {
    marginBottom: theme.spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  cardTitle: {
    fontSize: theme.typography.heading.sizes.h2,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
  },
  editButton: {
    padding: theme.spacing.sm,
  },
  fieldContainer: {
    marginBottom: theme.spacing.md,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  fieldLabel: {
    fontSize: theme.typography.label.size,
    fontWeight: theme.typography.label.fontWeight,
    color: theme.colors.textPrimary,
    marginLeft: theme.spacing.sm,
  },
  fieldValue: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
    marginLeft: 28,
  },
  fieldInput: {
    marginBottom: 0,
    marginLeft: 28,
  },
  locationInfo: {
    marginBottom: theme.spacing.sm,
  },
  locationText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
  },
  weatherInfo: {
    backgroundColor: theme.colors.backgroundSuccess,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.small,
  },
  weatherRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  weatherLabel: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
  },
  weatherValue: {
    fontSize: theme.typography.label.size,
    fontWeight: theme.typography.label.fontWeight,
    color: theme.colors.textPrimary,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  statLabel: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  statValue: {
    fontSize: theme.typography.body.size,
    fontWeight: theme.typography.label.fontWeight,
    color: theme.colors.textPrimary,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.backgroundMuted,
  },
  actionText: {
    flex: 1,
    fontSize: theme.typography.body.size,
    color: theme.colors.textPrimary,
    marginLeft: theme.spacing.md,
  },
  logoutButton: {
    marginTop: theme.spacing.md,
  },
});

export default FarmerProfileScreen;
