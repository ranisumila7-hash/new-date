import React, { useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet, Alert, TextInput } from 'react-native';
import { COLORS, SIZES } from '../../constants/theme';
import { Button, Input, Card } from '../../components/ui/Button';
import { AuthService } from '../../services/auth/authService';
import { useAuthStore } from '../../hooks/useStore';

const LoginScreen = ({ navigation }: any) => {
  const [loginMethod, setLoginMethod] = useState<'phone' | 'email' | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser, setIsAuthenticated } = useAuthStore();

  const handlePhoneLogin = async () => {
    if (!phoneNumber.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }

    try {
      setLoading(true);
      await AuthService.signUpWithPhoneOTP(phoneNumber);
      navigation.navigate('OTPVerification', { phoneNumber });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    try {
      setLoading(true);
      const result = await AuthService.signInWithEmail(email, password);
      if (result.success) {
        setUser(result.user);
        setIsAuthenticated(true);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      // In production, use GoogleSignIn library
      Alert.alert('Coming Soon', 'Google Sign-In integration coming soon');
    } catch (error) {
      Alert.alert('Error', 'Google login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAppleLogin = async () => {
    try {
      setLoading(true);
      // In production, use AppleAuthentication library
      Alert.alert('Coming Soon', 'Apple Sign-In integration coming soon');
    } catch (error) {
      Alert.alert('Error', 'Apple login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Logo & Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>💜 SoulBond</Text>
        <Text style={styles.title}>Find Your Perfect Match</Text>
        <Text style={styles.subtitle}>Serious relationships & marriage-ready connections</Text>
      </View>

      {/* Social Login Options */}
      {!loginMethod && (
        <View style={styles.socialContainer}>
          <Button
            title="📱 Continue with Phone"
            onPress={() => setLoginMethod('phone')}
            variant="primary"
            size="large"
            style={styles.socialButton}
          />

          <Button
            title="📧 Continue with Email"
            onPress={() => setLoginMethod('email')}
            variant="outline"
            size="large"
            style={styles.socialButton}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="🔵 Google"
            onPress={handleGoogleLogin}
            variant="secondary"
            size="large"
            style={styles.socialButton}
          />

          <Button
            title="🍎 Apple"
            onPress={handleAppleLogin}
            variant="secondary"
            size="large"
            style={styles.socialButton}
          />
        </View>
      )}

      {/* Phone Login */}
      {loginMethod === 'phone' && (
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>Phone Number</Text>
          <Text style={styles.formSubtitle}>We'll send you an OTP to verify</Text>

          <View style={styles.phoneInputContainer}>
            <Text style={styles.countryCode}>+91</Text>
            <TextInput
              style={styles.phoneInput}
              placeholder="Your 10-digit number"
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              maxLength={10}
              editable={!loading}
            />
          </View>

          <Button
            title="Send OTP"
            onPress={handlePhoneLogin}
            loading={loading}
            style={styles.submitButton}
          />

          <TouchableOpacity onPress={() => setLoginMethod(null)}>
            <Text style={styles.backLink}>← Back to options</Text>
          </TouchableOpacity>
        </Card>
      )}

      {/* Email Login */}
      {loginMethod === 'email' && (
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>Email & Password</Text>

          <Input
            placeholder="Email Address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <Input
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            title="Login"
            onPress={handleEmailLogin}
            loading={loading}
            style={styles.submitButton}
          />

          <TouchableOpacity onPress={() => setLoginMethod(null)}>
            <Text style={styles.backLink}>← Back to options</Text>
          </TouchableOpacity>
        </Card>
      )}

      {/* Sign Up Link */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Don't have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
          <Text style={styles.signupLink}>Sign up here</Text>
        </TouchableOpacity>
      </View>

      {/* Legal */}
      <View style={styles.legalContainer}>
        <Text style={styles.legalText}>
          By logging in, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    paddingVertical: SIZES.xl,
    paddingHorizontal: SIZES.lg,
  },
  header: {
    marginBottom: SIZES.xl,
    alignItems: 'center',
  },
  logo: {
    fontSize: 48,
    marginBottom: SIZES.base,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SIZES.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 20,
  },
  socialContainer: {
    marginBottom: SIZES.xl,
  },
  socialButton: {
    marginBottom: SIZES.base,
    borderRadius: 12,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SIZES.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    marginHorizontal: SIZES.base,
    color: COLORS.textLight,
    fontSize: 12,
  },
  formCard: {
    padding: SIZES.lg,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.sm,
  },
  formSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: SIZES.lg,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    marginBottom: SIZES.lg,
    paddingHorizontal: SIZES.base,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  countryCode: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginRight: SIZES.sm,
  },
  phoneInput: {
    flex: 1,
    paddingVertical: SIZES.sm,
    fontSize: 16,
    color: COLORS.text,
  },
  submitButton: {
    marginVertical: SIZES.lg,
  },
  backLink: {
    textAlign: 'center',
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: SIZES.base,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SIZES.xl,
  },
  footerText: {
    color: COLORS.textLight,
    fontSize: 14,
  },
  signupLink: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  legalContainer: {
    marginTop: SIZES.xl,
    paddingHorizontal: SIZES.base,
  },
  legalText: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default LoginScreen;
