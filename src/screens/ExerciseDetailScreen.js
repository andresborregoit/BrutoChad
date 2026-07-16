import React from 'react';
import { Alert } from 'react-native';
import ExerciseDetail from '../components/ExerciseDetail';
import { useAuth } from '../context/AuthContext';
import { useActionFeedback } from '../context/ActionFeedbackContext';
import { useLanguage } from '../i18n/LanguageContext';
import { translateExerciseName } from '../i18n/exerciseTranslations';
import { enviarNotificacion } from '../services/notifications';
import { guardarEjercicioEnRutina, rutinaErrorMessage } from '../services/rutinaService';

export default function ExerciseDetailScreen({ route }) {
  const { usuario } = useAuth();
  const { showActionFeedback } = useActionFeedback();
  const { language, t } = useLanguage();
  const uid = usuario?.uid;
  const exercise = route.params?.exercise;
  const fromRoutine = route.params?.fromRoutine === true || route.params?.fromRoutine === 'true';

  async function guardar(ejercicio) {
    if (!uid) {
      Alert.alert(t('common.error'), t('common.noUser'));
      return;
    }

    try {
      await guardarEjercicioEnRutina(uid, ejercicio);
      const exerciseName = translateExerciseName(ejercicio.name, language);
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

  return <ExerciseDetail exercise={exercise} onSave={guardar} showSaveButton={!fromRoutine} />;
}
