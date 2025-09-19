import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';

const RetailerProfileScreen = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuth();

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

  // Fallbacks for theme values in case theme or its properties are undefined
  const getThemeValue = (path, fallback) => {
    try {
      return path.split('.').reduce((acc, key) => acc && acc[key], theme) ?? fallback;
    } catch {
      return fallback;
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: getThemeValue('colors.backgroundMuted', '#f5f5f5'),
    },
    content: {
      flex: 1,
      paddingHorizontal: getThemeValue('spacing.lg', 24),
      paddingVertical: getThemeValue('spacing.xl', 32),
    },
    header: {
      alignItems: 'center',
      marginBottom: getThemeValue('spacing.xl', 32),
    },
    avatarContainer: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: getThemeValue('colors.primary', '#4CAF50'),
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: getThemeValue('spacing.md', 16),
    },
    avatarText: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#fff',
    },
    userName: {
      fontSize: getThemeValue('typography.heading.sizes.h1', 28),
      fontWeight: getThemeValue('typography.heading.fontWeight', 'bold'),
      color: getThemeValue('colors.textPrimary', '#222'),
      marginBottom: getThemeValue('spacing.xs', 8),
    },
    userRole: {
      fontSize: getThemeValue('typography.body.size', 16),
      color: getThemeValue('colors.textSecondary', '#666'),
    },
    infoContainer: {
      backgroundColor: '#fff',
      borderRadius: getThemeValue('borderRadius.medium', 12),
      padding: getThemeValue('spacing.lg', 24),
      marginBottom: getThemeValue('spacing.lg', 24),
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: getThemeValue('spacing.md', 16),
    },
    infoLabel: {
      fontSize: getThemeValue('typography.body.size', 16),
      color: getThemeValue('colors.textSecondary', '#666'),
      marginLeft: getThemeValue('spacing.sm', 12),
      minWidth: 60,
    },
    infoValue: {
      fontSize: getThemeValue('typography.body.size', 16),
      color: getThemeValue('colors.textPrimary', '#222'),
      fontWeight: '500',
      marginLeft: getThemeValue('spacing.sm', 12),
      flex: 1,
    },
    subtitle: {
      fontSize: getThemeValue('typography.body.size', 16),
      color: getThemeValue('colors.textSecondary', '#666'),
      textAlign: 'center',
      marginBottom: getThemeValue('spacing.xl', 32),
    },
    logoutButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#FF6B6B',
      paddingVertical: getThemeValue('spacing.md', 16),
      paddingHorizontal: getThemeValue('spacing.xl', 32),
      borderRadius: getThemeValue('borderRadius.medium', 12),
      marginTop: 'auto',
    },
    logoutIcon: {
      marginRight: getThemeValue('spacing.sm', 8),
    },
    logoutText: {
      color: '#fff',
      fontSize: getThemeValue('typography.body.size', 16),
      fontWeight: 'bold',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0)?.toUpperCase() || 'R'}
            </Text>
          </View>
          <Text style={styles.userName}>{user?.name || 'Retailer'}</Text>
          <Text style={styles.userRole}>🏪 Retailer</Text>
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.infoLabel}>Name:</Text>
            <Text style={styles.infoValue}>{user?.name || 'Not specified'}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{user?.email || 'Not specified'}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{user?.phone || 'Not specified'}</Text>
          </View>
        </View>

        <Text style={styles.subtitle}>Profile management coming soon</Text>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#fff" style={styles.logoutIcon} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default RetailerProfileScreen;
