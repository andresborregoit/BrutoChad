import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useAuth } from '../context/AuthContext';
import { useActionFeedback } from '../context/ActionFeedbackContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  translateExerciseField,
  translateInstructions,
  translateExerciseName,
} from '../i18n/exerciseTranslations';
import { ExerciseImage } from '../components/ExerciseCard';
import { imagenDeEjercicio } from '../services/exerciseLocalization';
import { enviarNotificacion } from '../services/notifications';
import { routineItemToExercise } from '../services/routineExerciseAdapter';
import {
  completarImagenesRutina,
  eliminarEjercicioDeRutina,
  listarRutina,
  rutinaErrorMessage,
} from '../services/rutinaService';
import { C } from '../theme';

function DeleteExerciseButton({ accessibilityLabel, onPress }) {
  return (
    <TouchableOpacity
      onPress={(event) => {
        event?.stopPropagation?.();
        onPress?.();
      }}
      style={s.deleteButton}
      activeOpacity={0.72}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name="close" size={18} color="#ff7a7a" />
    </TouchableOpacity>
  );
}

export default function MiRutinaScreen({ navigation }) {
  const { usuario } = useAuth();
  const { showActionFeedback } = useActionFeedback();
  const { language, t } = useLanguage();
  const uid = usuario?.uid;
  const [rutina, setRutina] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    if (!uid) {
      setRutina([]);
      setError('');
      return;
    }

    setCargando(true);
    setError('');

    try {
      const items = await listarRutina(uid);
      setRutina(items);

      if (items.length > 0) {
        completarImagenesRutina(uid, items)
          .then(setRutina)
          .catch((err) => {
            console.warn('No se pudieron completar imagenes de rutina', err?.code, err?.message);
          });
      }
    } catch (err) {
      console.warn('No se pudo cargar la rutina', err?.code, err?.message);
      const message = rutinaErrorMessage(err, t('routine.loadingError'), language);
      setRutina([]);
      setError(message);
      Alert.alert(t('common.error'), message);
    } finally {
      setCargando(false);
    }
  }, [language, t, uid]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  async function eliminar(id, nombre, displayName = nombre) {
    if (!uid) {
      Alert.alert(t('common.error'), t('common.noUser'));
      return;
    }

    try {
      await eliminarEjercicioDeRutina(uid, id);
      setRutina((prev) => prev.filter((item) => item.id !== id));
      showActionFeedback({
        title: t('routine.deletedTitle'),
        message: t('routine.deletedMessage', { name: displayName }),
      });
      try {
        await enviarNotificacion(
          t('routine.deletedNotificationTitle'),
          t('routine.deletedNotificationBody', { name: displayName })
        );
      } catch (notificationError) {
        console.warn('No se pudo enviar notificacion de ejercicio eliminado', notificationError?.code, notificationError?.message);
      }
    } catch (err) {
      console.warn('No se pudo eliminar de la rutina', err?.code, err?.message);
      Alert.alert(t('common.error'), rutinaErrorMessage(err, t('routine.deleteError'), language));
    }
  }

  function confirmar(id, nombre, displayName) {
    Alert.alert(t('routine.deleteTitle'), t('routine.deleteMessage', { name: displayName }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => eliminar(id, nombre, displayName) },
    ]);
  }

  function abrirDetalle(item) {
    navigation.navigate('Ejercicios', {
      screen: 'ExerciseDetail',
      params: { exercise: routineItemToExercise(item), fromRoutine: true },
    });
  }

  function renderEjercicio({ item }) {
    const displayName = translateExerciseName(item.sourceName || item.nombre, language);
    const muscle = translateExerciseField(item.sourceTarget || item.musculoKey || item.musculo, language);
    const difficulty = translateExerciseField(item.dificultad, language);
    const type = translateExerciseField(item.sourceBodyPart || item.tipo, language);
    const instructions = translateInstructions(item.sourceInstructions || item.instrucciones, language).join(' ');

    return (
      <TouchableOpacity style={s.card} activeOpacity={0.86} onPress={() => abrirDetalle(item)}>
        <DeleteExerciseButton
          accessibilityLabel={t('routine.deleteAccessibility', { name: displayName })}
          onPress={() => confirmar(item.id, item.nombre, displayName)}
        />

        <ExerciseImage
          uri={item.imageUrl}
          fallbackSource={imagenDeEjercicio(item)}
          style={s.cardImagen}
        />
        <View style={s.cardHeader}>
          <Text style={s.cardNombre}>{displayName}</Text>
        </View>
        <View style={s.badges}>
          <Text style={s.badge}>{muscle}</Text>
          <Text style={s.badge}>{difficulty}</Text>
          <Text style={s.badge}>{type}</Text>
        </View>
        <Text style={s.instrucciones} numberOfLines={2}>{instructions}</Text>
      </TouchableOpacity>
    );
  }

  if (cargando) {
    return (
      <View style={[s.container, s.centro]}>
        <ActivityIndicator size="large" color={C.textPrimary} />
      </View>
    );
  }

  return (
    <View style={s.container}>
      {error ? (
        <View style={s.centro}>
          <Text style={s.errorTitle}>{error}</Text>
          <Text style={s.errorText}>{t('routine.retryConnection')}</Text>
          <TouchableOpacity style={s.retryButton} onPress={cargar}>
            <Text style={s.retryText}>{t('common.retry').toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
      ) : rutina.length === 0 ? (
        <View style={s.centro}>
          <Ionicons name="clipboard-outline" size={48} color={C.textMuted} />
          <Text style={s.vacioTxt}>{t('routine.emptyTitle')}</Text>
          <Text style={s.vacioSub}>{t('routine.emptySubtitle')}</Text>
        </View>
      ) : (
        <>
          <Text style={s.contador}>{t('routine.counter', { count: rutina.length })}</Text>
          <FlatList
            data={rutina}
            keyExtractor={(item) => item.id}
            renderItem={renderEjercicio}
            contentContainerStyle={s.list}
          />
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container:     { flex:1, backgroundColor:C.bg, padding:16 },
  centro:        { flex:1, alignItems:'center', justifyContent:'center', gap:10 },
  contador:      { color:C.textMuted, fontSize:10, marginBottom:14, textTransform:'uppercase', letterSpacing:2 },
  card:          { backgroundColor:C.bgCard, borderRadius:10, padding:16, paddingTop:30, marginBottom:12,
                   borderWidth:1, borderColor:C.border, position:'relative' },
  deleteButton:  { position:'absolute', right:10, top:10, zIndex:2, width:34, height:34, borderRadius:17,
                   alignItems:'center', justifyContent:'center', backgroundColor:'#2a2a2a',
                   borderWidth:1, borderColor:'rgba(255,255,255,0.08)' },
  cardImagen:    { width:'100%', height:148, borderRadius:8, marginBottom:12, backgroundColor:'#ffffff' },
  cardHeader:    { flexDirection:'row', alignItems:'center', marginBottom:10 },
  cardNombre:    { color:C.textPrimary, fontSize:14, fontWeight:'800', flex:1, letterSpacing:0.5 },
  badges:        { flexDirection:'row', gap:6, marginBottom:8, flexWrap:'wrap' },
  badge:         { backgroundColor:C.accentDark, color:C.textSecondary, fontSize:10,
                   paddingVertical:3, paddingHorizontal:8, borderRadius:4 },
  instrucciones: { color:C.textMuted, fontSize:12, lineHeight:18 },
  list:          { paddingBottom:96 },
  errorTitle:    { color:C.textPrimary, fontSize:17, fontWeight:'900', textAlign:'center', textTransform:'uppercase' },
  errorText:     { color:C.textMuted, fontSize:13, lineHeight:20, textAlign:'center' },
  retryButton:   { backgroundColor:C.btnBg, borderRadius:7, marginTop:8, paddingHorizontal:18, paddingVertical:12 },
  retryText:     { color:C.btnText, fontSize:11, fontWeight:'900', letterSpacing:1.4 },
  vacioTxt:      { color:C.textSecondary, fontSize:16, fontWeight:'800', textTransform:'uppercase', letterSpacing:2 },
  vacioSub:      { color:C.textMuted, fontSize:12, textAlign:'center' },
});
