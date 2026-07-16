import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { enviarNotificacion } from '../services/notifications';
import { useLanguage } from '../i18n/LanguageContext';
import { C } from '../theme';

export default function LoginScreen() {
  const { t } = useLanguage();
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [esRegistro, setEsRegistro] = useState(false);
  const [cargando, setCargando]     = useState(false);

  async function handleSubmit() {
    if (!email || !password) return Alert.alert(t('common.error'), t('auth.completeFields'));
    setCargando(true);
    try {
      if (esRegistro) {
        await createUserWithEmailAndPassword(auth, email, password);
        await enviarNotificacion('BRUTOCHAD', t('auth.accountCreated'));
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        await enviarNotificacion('BRUTOCHAD', t('auth.sessionStarted'));
      }
    } catch (e) {
      Alert.alert(t('common.error'), traducirError(e.code));
    } finally {
      setCargando(false);
    }
  }

  function traducirError(codigo) {
    const map = {
      'auth/email-already-in-use': t('auth.emailInUse'),
      'auth/invalid-email':        t('auth.invalidEmail'),
      'auth/weak-password':        t('auth.weakPassword'),
      'auth/invalid-credential':   t('auth.invalidCredential'),
    };
    return map[codigo] || t('auth.genericError');
  }

  return (
    <KeyboardAvoidingView
      style={s.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Logo */}
      <View style={s.logoWrap}>
        <Text style={s.logoIcon}>🏋️</Text>
        <Text style={s.logoText}>BRUTOCHAD</Text>
        <Text style={s.logoSub}>{t('auth.tagline')}</Text>
      </View>

      {/* Formulario */}
      <View style={s.form}>
        <Text style={s.label}>{esRegistro ? t('auth.createAccount') : t('auth.signIn')}</Text>

        <TextInput style={s.input} placeholder={t('auth.email')} placeholderTextColor={C.textMuted}
          value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={s.input} placeholder={t('auth.password')} placeholderTextColor={C.textMuted}
          value={password} onChangeText={setPassword} secureTextEntry />

        <TouchableOpacity style={s.boton} onPress={handleSubmit} disabled={cargando}>
          <Text style={s.botonTxt}>
            {cargando ? t('auth.loading') : esRegistro ? t('auth.register') : t('auth.enter')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.switchBtn} onPress={() => setEsRegistro(!esRegistro)}>
          <Text style={s.switchTxt}>
            {esRegistro ? t('auth.hasAccount') : t('auth.noAccount')}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:C.bg, alignItems:'center', justifyContent:'center', padding:28 },
  logoWrap:  { alignItems:'center', marginBottom:48 },
  logoIcon:  { fontSize:52, marginBottom:12 },
  logoText:  { fontSize:32, fontWeight:'900', color:C.textPrimary, letterSpacing:4 },
  logoSub:   { fontSize:12, color:C.textMuted, marginTop:4, letterSpacing:2, textTransform:'uppercase' },
  form:      { width:'100%' },
  label:     { color:C.textSecondary, fontSize:11, letterSpacing:3, marginBottom:16, textTransform:'uppercase' },
  input:     { width:'100%', backgroundColor:C.bgInput, color:C.textPrimary, borderRadius:8,
               padding:14, marginBottom:12, fontSize:15, borderWidth:1, borderColor:C.border },
  boton:     { width:'100%', backgroundColor:C.btnBg, padding:16, borderRadius:8,
               alignItems:'center', marginTop:8, marginBottom:20 },
  botonTxt:  { color:C.btnText, fontSize:14, fontWeight:'900', letterSpacing:2 },
  switchBtn: { alignItems:'center' },
  switchTxt: { color:C.textSecondary, fontSize:13 },
});
