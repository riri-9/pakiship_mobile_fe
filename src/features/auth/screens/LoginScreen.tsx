import { useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoginFormMain } from '../components/LoginFormMain';
import { LoginHeader } from '../components/LoginHeader';
import { LoginLeftPanel } from '../components/LoginLeftPanel';
import { loginColors } from '../components/LoginStyles';

const INITIAL_FORM = { identifier: '', password: '' };
const INITIAL_ERRORS = { identifier: '', password: '' };

export function LoginScreen({
  onNavigateToSignUp,
  onAuthSuccess,
}: {
  onNavigateToSignUp?: () => void;
  onAuthSuccess?: (role?: 'customer' | 'admin') => void;
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [showPassword, setShowPassword] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);

  const isEmail = useMemo(() => formData.identifier.includes('@') || formData.identifier === '' || !/^\d+$/.test(formData.identifier), [formData.identifier]);

  const handleIdentifierChange = (value: string) => {
    const cleaned = value.trimStart();
    setFormData((current) => ({ ...current, identifier: cleaned }));
    setErrors((current) => ({ ...current, identifier: '' }));
  };

  const validateLogin = () => {
    const nextErrors = { identifier: '', password: '' };

    if (!formData.identifier.trim()) {
      nextErrors.identifier = 'Please enter your email or mobile number.';
    } else if (isEmail) {
      const emailPattern = /\S+@\S+\.\S+/;
      if (!emailPattern.test(formData.identifier.trim())) {
        nextErrors.identifier = 'Please enter a valid email address.';
      }
    } else if (formData.identifier.trim().length !== 10) {
      nextErrors.identifier = 'Use a 10-digit mobile number without the country code.';
    }

    if (!formData.password.trim()) {
      nextErrors.password = 'Please enter your password.';
    } else if (formData.password.trim().length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    setErrors(nextErrors);
    return !nextErrors.identifier && !nextErrors.password;
  };

  const handleLoginSubmit = () => {
    if (!validateLogin()) {
      return;
    }

    const normalizedIdentifier = formData.identifier.trim().toLowerCase();
    const role = normalizedIdentifier === 'admin@pakipark.ph' ? 'admin' : 'customer';

    if (onAuthSuccess) {
      onAuthSuccess(role);
      return;
    }

    Alert.alert('Access verified', 'Your Expo login screen is ready for backend integration.');
  };

  const handleForgotPassword = () => {
    Alert.alert('Forgot password', 'Password recovery flow can be connected here.');
  };

  const handleHeaderBackPress = () => {
    Alert.alert('Back button unavailable', 'Connect this screen to navigation before using the back button.');
  };

  const handleSocialClick = (provider: string) => {
    if (onAuthSuccess) {
      onAuthSuccess('customer');
      return;
    }

    Alert.alert(`${provider} sign in`, `Connect your ${provider} flow when backend auth is ready.`);
  };

  const handleNavigateToSignUp = () => {
    if (onNavigateToSignUp) {
      onNavigateToSignUp();
      return;
    }

    Alert.alert('Sign up unavailable', 'Connect this screen to navigation before opening sign up.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LoginHeader onBackPress={handleHeaderBackPress} />
      <View style={styles.contentBackground}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.heroArea}>
              <LoginLeftPanel />
            </View>

            <View
              collapsable={false}
              nativeID="login-screen"
              testID="login-screen-root"
              style={styles.screenCard}
            >
              <LoginFormMain
                formData={formData}
                setFormData={setFormData}
                errors={errors}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                isEmail={isEmail}
                keepLoggedIn={keepLoggedIn}
                setKeepLoggedIn={setKeepLoggedIn}
                onSubmit={handleLoginSubmit}
                onForgotPassword={handleForgotPassword}
                onSocialClick={handleSocialClick}
                handleIdentifierChange={handleIdentifierChange}
                onCreateAccount={handleNavigateToSignUp}
              />
            </View>
          </ScrollView>
      </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentBackground: {
    flex: 1,
    backgroundColor: '#EFF4FA',
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 10,
    marginTop: -30,
    paddingBottom: 30,
    gap: 10,
  },
  heroArea: {
    paddingTop: 30,
    paddingBottom: 22,
    paddingHorizontal: 20,
  },
  screenCard: {
    marginHorizontal: 6,
    marginTop: 0,
    borderRadius: 36,
    overflow: 'hidden',
    paddingBottom: 12,
  },
});
