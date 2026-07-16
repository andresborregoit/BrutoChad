import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Image, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { signOut, updateProfile } from 'firebase/auth';
import { auth } from '../services/firebase';
import { enviarNotificacion } from '../services/notifications';
import { useLanguage } from '../i18n/LanguageContext';
import { C } from '../theme';

const LANGUAGE_OPTIONS = [
  { code: 'es', labelKey: 'language.spanish' },
  { code: 'en', labelKey: 'language.english' },
];

export default function PerfilScreen() {
  const usuario = auth.currentUser;
  const { language, setLanguage, t } = useLanguage();
  const [fotoPerfil, setFotoPerfil] = useState(usuario?.photoURL || '');
  const inicial = usuario?.email?.charAt(0).toUpperCase() || '?';

  useEffect(() => {
    let mounted = true;

    async function cargarFoto() {
      if (!usuario?.uid) return;
      const fotoGuardada = await AsyncStorage.getItem(`profile-photo:${usuario.uid}`);
      if (mounted) {
        setFotoPerfil(fotoGuardada || usuario.photoURL || '');
      }
    }

    cargarFoto();

    return () => {
      mounted = false;
    };
  }, [usuario?.photoURL, usuario?.uid]);

  async function cambiarFoto() {
    if (!usuario?.uid) return;

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t('profile.permissionTitle'), t('profile.permissionMessage'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      mediaTypes: ['images'],
      quality: 0.85,
    });

    if (result.canceled || !result.assets?.[0]?.uri) return;

    const uri = result.assets[0].uri;
    setFotoPerfil(uri);
    await AsyncStorage.setItem(`profile-photo:${usuario.uid}`, uri);
    await updateProfile(usuario, { photoURL: uri });
  }

  function cerrarSesion() {
    Alert.alert(t('profile.logoutTitle'), t('profile.logoutMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('profile.logoutConfirm'), style: 'destructive',
        onPress: async () => {
          await enviarNotificacion('BRUTOCHAD', t('profile.logoutNotification'));
          await signOut(auth);
        },
      },
    ]);
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.container}>
      <TouchableOpacity style={s.avatarButton} onPress={cambiarFoto} activeOpacity={0.78}>
        <View style={s.avatarWrap}>
          <View style={s.avatar}>
            {fotoPerfil ? (
              <Image source={{ uri: fotoPerfil }} style={s.avatarImage} />
            ) : (
              <Text style={s.avatarTxt}>{inicial}</Text>
            )}
          </View>
          <View style={s.cameraBadge}>
            <Ionicons name="camera-outline" size={18} color={C.btnText} />
          </View>
        </View>
      </TouchableOpacity>
      <Text style={s.appName}>BRUTOCHAD</Text>
      <Text style={s.email}>{usuario?.email}</Text>

      <View style={s.infoBox}>
        <View style={s.infoRow}>
          <Text style={s.infoLabel}>{t('profile.memberSince').toUpperCase()}</Text>
          <Text style={s.infoVal}>
            {new Date(usuario?.metadata?.creationTime).toLocaleDateString(language === 'es' ? 'es-AR' : 'en-US')}
          </Text>
        </View>
        <View style={[s.infoRow, s.infoRowDivider]}>
          <Text style={s.infoLabel}>{t('profile.status').toUpperCase()}</Text>
          <Text style={[s.infoVal, { color:C.textPrimary }]}>{t('profile.active').toUpperCase()}</Text>
        </View>
      </View>

      <View style={s.settingsBox}>
        <Text style={s.sectionLabel}>{t('language.sectionTitle')}</Text>
        <View style={s.languageRow}>
          {LANGUAGE_OPTIONS.map((option) => {
            const selected = language === option.code;
            return (
              <TouchableOpacity
                key={option.code}
                activeOpacity={0.76}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setLanguage(option.code)}
                style={[s.languageOption, selected && s.languageOptionOn]}
              >
                <Text style={[s.languageText, selected && s.languageTextOn]}>
                  {t(option.labelKey)}
                </Text>
                {selected && <Ionicons name="checkmark" size={16} color={C.textPrimary} />}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <TouchableOpacity style={s.btnSalir} onPress={cerrarSesion}>
        <Text style={s.btnSalirTxt}>{t('profile.logout').toUpperCase()}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen:     { flex:1, backgroundColor:C.bg },
  container:  { flexGrow:1, alignItems:'center', justifyContent:'center', padding:28, paddingBottom:104 },
  avatarButton:{ alignItems:'center', marginBottom:16 },
  avatarWrap:  { position:'relative', width:96, height:96, alignItems:'center', justifyContent:'center' },
  avatar:      { width:90, height:90, borderRadius:45, backgroundColor:C.bgInput,
                 borderWidth:2, borderColor:C.borderLight,
                 alignItems:'center', justifyContent:'center', overflow:'hidden' },
  avatarImage: { width:'100%', height:'100%' },
  avatarTxt:   { color:C.textPrimary, fontSize:36, fontWeight:'900' },
  cameraBadge: { position:'absolute', right:0, bottom:0, width:32, height:32, borderRadius:16,
                 backgroundColor:C.btnBg, borderWidth:2, borderColor:C.bg,
                 alignItems:'center', justifyContent:'center' },
  appName:     { color:C.textMuted, fontSize:10, letterSpacing:4, marginBottom:8 },
  email:       { color:C.textPrimary, fontSize:17, fontWeight:'800', marginBottom:4 },
  infoBox:     { width:'100%', backgroundColor:C.bgCard, borderRadius:10, padding:18,
                 marginBottom:14, marginTop:28, borderWidth:1, borderColor:C.border },
  infoRow:     { flexDirection:'row', justifyContent:'space-between', alignItems:'center' },
  infoRowDivider:{ borderTopWidth:1, borderTopColor:C.border, marginTop:12, paddingTop:12 },
  infoLabel:   { color:C.textMuted, fontSize:10, letterSpacing:2 },
  infoVal:     { color:C.textSecondary, fontSize:14, fontWeight:'700' },
  settingsBox: { width:'100%', backgroundColor:C.bgCard, borderRadius:10, padding:18,
                 marginBottom:32, borderWidth:1, borderColor:C.border },
  sectionLabel:{ color:C.textMuted, fontSize:10, letterSpacing:2, marginBottom:12, textTransform:'uppercase' },
  languageRow: { flexDirection:'row', gap:10 },
  languageOption:{ flex:1, minHeight:42, borderRadius:8, borderWidth:1, borderColor:C.border,
                   backgroundColor:C.bgInput, alignItems:'center', justifyContent:'center',
                   flexDirection:'row', gap:7, paddingHorizontal:12 },
  languageOptionOn:{ borderColor:C.borderLight, backgroundColor:'#2a2a2a' },
  languageText:{ color:C.textMuted, fontSize:13, fontWeight:'800' },
  languageTextOn:{ color:C.textPrimary },
  btnSalir:    { width:'100%', backgroundColor:C.bgCard, padding:16, borderRadius:8,
                 alignItems:'center', borderWidth:1, borderColor:C.borderLight },
  btnSalirTxt: { color:C.textSecondary, fontSize:12, fontWeight:'900', letterSpacing:2 },
});
