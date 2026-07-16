import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ActionFeedbackProvider } from './src/context/ActionFeedbackContext';
import { LanguageProvider } from './src/i18n/LanguageContext';
import LoginScreen  from './src/screens/LoginScreen';
import AppNavigator from './src/navigation/AppNavigator';
import { C } from './src/theme';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <View style={{ flex:1, backgroundColor:C.bg, alignItems:'center', justifyContent:'center' }}>
        <ActivityIndicator size="large" color={C.textPrimary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {usuario
        ? <Stack.Screen name="App"   component={AppNavigator} />
        : <Stack.Screen name="Login" component={LoginScreen}  />
      }
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <ActionFeedbackProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </ActionFeedbackProvider>
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
