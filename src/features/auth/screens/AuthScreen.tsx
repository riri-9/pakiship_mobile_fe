import { useState } from 'react';

import { LoginScreen } from './LoginScreen';
import { SignUpScreen } from './SignUpScreen';

export function AuthScreen({ onAuthSuccess }: { onAuthSuccess?: (role?: 'customer' | 'admin') => void }) {
  const [screen, setScreen] = useState<'login' | 'signup'>('login');

  if (screen === 'signup') {
    return (
      <SignUpScreen
        onBackToLogin={() => setScreen('login')}
        onAuthSuccess={onAuthSuccess}
      />
    );
  }

  return (
    <LoginScreen
      onNavigateToSignUp={() => setScreen('signup')}
      onAuthSuccess={onAuthSuccess}
    />
  );
}
