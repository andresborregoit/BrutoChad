import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ExerciseList from '../components/ExerciseList';
import { fetchExercises } from '../services/exerciseApi';
import { useAuth } from '../context/AuthContext';
import { useActionFeedback } from '../context/ActionFeedbackContext';
import { useLanguage } from '../i18n/LanguageContext';
import { translateExerciseName } from '../i18n/exerciseTranslations';
import { enviarNotificacion } from '../services/notifications';
import { guardarEjercicioEnRutina, rutinaErrorMessage } from '../services/rutinaService';
import { C } from '../theme';

export default function HomeScreen({ navigation }) {
  const { usuario } = useAuth();
  const { showActionFeedback } = useActionFeedback();
  const { language, t } = useLanguage();
  const uid = usuario?.uid;
  const [bodyPart, setBodyPart] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadExercises = useCallback(async (selectedBodyPart) => {
    setLoading(true);
    setError('');

    try {
      const data = await fetchExercises(selectedBodyPart);
      setExercises(data);
    } catch (err) {
      setExercises([]);
      setError(t('home.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadExercises('all');
  }, [loadExercises]);

  function changeBodyPart(nextBodyPart) {
    setBodyPart(nextBodyPart);
    loadExercises(nextBodyPart);
  }

  function openDetail(exercise) {
    navigation.navigate('ExerciseDetail', { exercise });
  }

  async function saveExercise(exercise) {
    if (!uid) {
      Alert.alert(t('common.error'), t('common.noUser'));
      return;
    }

    try {
      await guardarEjercicioEnRutina(uid, exercise);
      const exerciseName = translateExerciseName(exercise.name, language);
      showActionFeedback({
        title: t('exercise.savedTitle'),
        message: t('exercise.savedMessage', { name: exerciseName }),
      });
      try {
        await enviarNotificacion(
          t('exercise.savedTitle'),
          t('exercise.savedNotificationBody', { name: exerciseName })
        );
      } catch (notificationError) {
        console.warn('No se pudo enviar notificacion de ejercicio guardado', notificationError?.code, notificationError?.message);
      }
    } catch (error) {
      console.warn('No se pudo guardar el ejercicio', error?.code, error?.message);
      Alert.alert(t('common.error'), rutinaErrorMessage(error, t('exercise.saveError'), language));
    }
  }

  return (
    <View style={s.container}>
      {loading ? (
        <View style={s.center}>
          <ActivityIndicator size="large" color={C.textPrimary} />
          <Text style={s.centerText}>{t('home.loadingExercises')}</Text>
        </View>
      ) : error ? (
        <View style={s.center}>
          <Text style={s.stateTitle}>{t('home.apiDisconnected')}</Text>
          <Text style={s.stateText}>{error}</Text>
          <TouchableOpacity style={s.retryButton} onPress={() => loadExercises(bodyPart)}>
            <Text style={s.retryText}>{t('common.retry').toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
      ) : exercises.length === 0 ? (
        <View style={s.center}>
          <Text style={s.stateTitle}>{t('home.noExercises')}</Text>
          <Text style={s.stateText}>{t('home.noResultsForFilter')}</Text>
          <TouchableOpacity style={s.retryButton} onPress={() => loadExercises(bodyPart)}>
            <Text style={s.retryText}>{t('common.reload').toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ExerciseList
          exercises={exercises}
          selectedBodyPart={bodyPart}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onBodyPartChange={changeBodyPart}
          onExercisePress={openDetail}
          onSaveExercise={saveExercise}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
    padding: 16,
  },
  center: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  centerText: {
    color: C.textMuted,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 14,
    textTransform: 'uppercase',
  },
  stateTitle: {
    color: C.textPrimary,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  stateText: {
    color: C.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 18,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: C.btnBg,
    borderRadius: 7,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  retryText: {
    color: C.btnText,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
});
