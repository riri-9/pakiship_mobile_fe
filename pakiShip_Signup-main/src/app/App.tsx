import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from '../navigation/RootNavigator';
import { JobsProvider } from '../features/driver/context/JobsContext';
import { AuthSessionProvider } from '../features/auth/context/AuthSessionContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthSessionProvider>
        <JobsProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </JobsProvider>
      </AuthSessionProvider>
    </SafeAreaProvider>
  );
}
