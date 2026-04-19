import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useState } from 'react';

import { AuthScreen } from '@features/auth/screens/AuthScreen';
import { RootNavigator } from '@navigation/RootNavigator';

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [authenticatedAsAdmin, setAuthenticatedAsAdmin] = useState(false);

  const handleAuthSuccess = (role: 'customer' | 'admin' = 'customer') => {
    setAuthenticated(true);
    setAuthenticatedAsAdmin(role === 'admin');
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {authenticated ? (
        <RootNavigator initialRouteName={authenticatedAsAdmin ? 'AdminHome' : 'CustomerHome'} />
      ) : (
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      )}
    </SafeAreaProvider>
  );
}
