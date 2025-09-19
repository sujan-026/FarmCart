import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const RegisterScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { getCurrentLocation } = useLocation();

  const handleInputChange = (field, value) => {
    if (field === 'role') {
      console.log('🔹 Role selected:', value);
    }
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { name, email, password, confirmPassword, phone, role } = formData;
    
    if (!name || !email || !password || !confirmPassword || !phone || !role) {
      Alert.alert('Error', 'Please fill all fields');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const { name, email, password, phone, role } = formData;
      console.log('🔹 Form data before registration:', formData);
      
      const userData = {
        name,
        phone,
        role,
      };
      console.log('🔹 UserData being sent to register:', userData);

      const { success } = await register(email, password, userData);
      
      if (success) {
        Alert.alert(
          'Success',
          'Account created successfully! You can now sign in.',
          [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
        );
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const RoleCard = ({ role, title, description, icon, selected, onSelect }) => (
    <Card
      onPress={onSelect}
      style={[
        styles.roleCard,
        selected && styles.selectedRoleCard,
      ]}
    >
      <Text style={styles.roleIcon}>{icon}</Text>
      <Text style={styles.roleTitle}>{title}</Text>
      <Text style={styles.roleDescription}>{description}</Text>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join FarmRetail today</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name"
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
            placeholder="Enter your full name"
          />

          <Input
            label="Email"
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="Enter your email"
          />

          <Input
            label="Phone Number"
            value={formData.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
            keyboardType="phone-pad"
            placeholder="Enter your phone number"
          />

          <Input
            label="Password"
            value={formData.password}
            onChangeText={(value) => handleInputChange('password', value)}
            // secureTextEntry
            placeholder="Create a password"
          />

          <Input
            label="Confirm Password"
            value={formData.confirmPassword}
            onChangeText={(value) => handleInputChange('confirmPassword', value)}
            // secureTextEntry
            placeholder="Confirm your password"
          />

          <Text style={styles.roleLabel}>I am a:</Text>
          <View style={styles.roleContainer}>
            <RoleCard
              role="farmer"
              title="Farmer"
              description="I grow and sell crops"
              icon="🚜"
              selected={formData.role === 'farmer'}
              onSelect={() => handleInputChange('role', 'farmer')}
            />
            <RoleCard
              role="retailer"
              title="Retailer"
              description="I buy from farmers"
              icon="🏪"
              selected={formData.role === 'retailer'}
              onSelect={() => handleInputChange('role', 'retailer')}
            />
          </View>

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            style={styles.registerButton}
          />

          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            style={styles.loginLink}
          >
            <Text style={styles.loginText}>
              Already have an account? <Text style={styles.loginTextBold}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundLight,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.heading.sizes.h1,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  form: {
    flex: 1,
  },
  roleLabel: {
    fontSize: theme.typography.label.size,
    fontWeight: theme.typography.label.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.lg,
  },
  roleCard: {
    flex: 0.48,
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedRoleCard: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.backgroundSuccess,
  },
  roleIcon: {
    fontSize: 40,
    marginBottom: theme.spacing.sm,
  },
  roleTitle: {
    fontSize: theme.typography.heading.sizes.h3,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  roleDescription: {
    fontSize: theme.typography.label.size,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  registerButton: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  loginLink: {
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  loginText: {
    fontSize: theme.typography.body.size,
    color: theme.colors.textSecondary,
  },
  loginTextBold: {
    color: theme.colors.primary,
    fontWeight: theme.typography.label.fontWeight,
  },
});

export default RegisterScreen;
