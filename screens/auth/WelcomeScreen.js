import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../theme';
import Button from '../../components/common/Button';

const WelcomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.secondary]}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>🌾</Text>
            </View>
            <Text style={styles.title}>FarmRetail</Text>
            <Text style={styles.subtitle}>
              Connecting Farmers and Retailers for Better Agriculture
            </Text>
          </View>

          <View style={styles.illustration}>
            <Text style={styles.illustrationText}>🚜 🌱 🏪</Text>
          </View>

          <View style={styles.footer}>
            <Button
              title="Get Started"
              onPress={() => navigation.navigate('Login')}
              style={styles.button}
              variant="secondary"
            />
            <Text style={styles.footerText}>
              Join thousands of farmers and retailers already using FarmRetail
            </Text>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    ...theme.shadows.card,
  },
  logoText: {
    fontSize: 40,
  },
  title: {
    fontSize: theme.typography.heading.sizes.h1 + 8,
    fontWeight: theme.typography.heading.fontWeight,
    color: theme.colors.white,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.body.size,
    color: theme.colors.white,
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 24,
  },
  illustration: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationText: {
    fontSize: 60,
    opacity: 0.8,
  },
  footer: {
    alignItems: 'center',
  },
  button: {
    width: '100%',
    marginBottom: theme.spacing.md,
  },
  footerText: {
    fontSize: theme.typography.label.size,
    color: theme.colors.white,
    textAlign: 'center',
    opacity: 0.8,
  },
});

export default WelcomeScreen;
