import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';
import { useLanguage } from '../i18n/LanguageContext';
import ExerciseNavigator from './ExerciseNavigator';
import MiRutinaScreen   from '../screens/MiRutinaScreen';
import CalisteniaScreen from '../screens/CalisteniaScreen';
import PerfilScreen     from '../screens/PerfilScreen';

const Tab = createBottomTabNavigator();

function Icono({ label, focused }) {
  const iconos = {
    Ejercicios: { name: 'barbell-outline', color: '#ff8a3d' },
    MiRutina:   { name: 'clipboard-outline', color: '#5cc8ff' },
    Calistenia: { name: 'body-outline', color: '#65d46e' },
    Perfil:     { name: 'person-outline', color: '#ff6fb1' },
  };
  const icono = iconos[label] || iconos.Ejercicios;

  return (
    <View style={s.tabIconWrap}>
      <Ionicons
        name={icono.name}
        size={focused ? 25 : 22}
        color={icono.color}
        style={{ opacity: focused ? 1 : 0.45 }}
      />
    </View>
  );
}

export default function AppNavigator() {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const bottomInset = Math.max(insets.bottom, 12);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => <Icono label={route.name} focused={focused} />,
        tabBarLabel: () => null,
        tabBarStyle: {
          backgroundColor: C.bgCard,
          borderTopColor:  C.border,
          borderTopWidth:  1,
          height:          64 + bottomInset,
          paddingBottom:   bottomInset,
          paddingTop:      6,
        },
        tabBarItemStyle:  s.tabItem,
        tabBarIconStyle:  s.tabIconSlot,
        headerStyle:      { backgroundColor: C.bgCard, shadowColor: 'transparent', elevation: 0 },
        headerTintColor:  C.textPrimary,
        headerTitleStyle: { fontWeight: '900', color: C.textPrimary, letterSpacing: 2, fontSize: 13 },
      })}
    >
      <Tab.Screen name="Ejercicios" component={ExerciseNavigator}
        options={{ title: t('nav.exercises').toUpperCase(), headerShown: false }} />
      <Tab.Screen name="MiRutina"   component={MiRutinaScreen}
        options={{ title: t('nav.myRoutine').toUpperCase() }} />
      <Tab.Screen name="Calistenia" component={CalisteniaScreen}
        options={{ title: t('nav.calisthenics').toUpperCase() }} />
      <Tab.Screen name="Perfil"     component={PerfilScreen}
        options={{ title: t('nav.settings').toUpperCase() }} />
    </Tab.Navigator>
  );
}

const s = StyleSheet.create({
  tabIconSlot: {
    alignItems: 'center',
    height: 38,
    justifyContent: 'center',
    marginTop: 0,
    overflow: 'visible',
    width: 42,
  },
  tabIconWrap: {
    alignItems: 'center',
    height: 38,
    justifyContent: 'center',
    overflow: 'visible',
    width: 42,
  },
  tabItem: {
    alignItems: 'center',
    height: 52,
    justifyContent: 'center',
    paddingTop: 0,
  },
});
