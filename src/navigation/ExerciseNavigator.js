import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ExerciseDetailScreen from '../screens/ExerciseDetailScreen';
import { C } from '../theme';
import { useLanguage } from '../i18n/LanguageContext';

const Stack = createNativeStackNavigator();

export default function ExerciseNavigator() {
  const { t } = useLanguage();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: C.bgCard },
        headerTintColor: C.textPrimary,
        headerTitleStyle: {
          color: C.textPrimary,
          fontSize: 13,
          fontWeight: '900',
          letterSpacing: 2,
        },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: C.bg },
      }}
    >
      <Stack.Screen name="ExerciseList" component={HomeScreen} options={{ title: t('nav.exercises').toUpperCase() }} />
      <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} options={{ title: t('nav.detail').toUpperCase() }} />
    </Stack.Navigator>
  );
}
