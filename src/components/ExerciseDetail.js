import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ExerciseImage } from './ExerciseCard';
import { C } from '../theme';
import { useLanguage } from '../i18n/LanguageContext';
import {
  translateExerciseField,
  translateInstructions,
  translateExerciseName,
} from '../i18n/exerciseTranslations';

function InfoRow({ label, value }) {
  return (
    <View style={s.infoRow}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={s.infoValue}>{value}</Text>
    </View>
  );
}

export default function ExerciseDetail({ exercise, onSave, showSaveButton = true }) {
  const { language, t } = useLanguage();
  const instructions = translateInstructions(exercise?.instructions || [], language);
  const name = translateExerciseName(exercise?.name, language);
  const bodyPart = translateExerciseField(exercise?.bodyPart || exercise?.bodyPartLabel, language);
  const target = translateExerciseField(exercise?.target || exercise?.targetLabel, language);
  const equipment = translateExerciseField(exercise?.equipment || exercise?.equipmentLabel, language);

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <ExerciseImage uri={exercise?.imageUrl} style={s.heroImage} />
      <Text style={s.name}>{name}</Text>

      <View style={s.panel}>
        <InfoRow label={t('exercise.bodyPart')} value={bodyPart} />
        <InfoRow label={t('exercise.targetMuscle')} value={target} />
        <InfoRow label={t('exercise.equipment')} value={equipment} />
      </View>

      {showSaveButton && (
        <TouchableOpacity style={s.saveButton} onPress={() => onSave?.(exercise)}>
          <Text style={s.saveText}>{t('exercise.addToRoutine').toUpperCase()}</Text>
        </TouchableOpacity>
      )}

      <Text style={s.sectionTitle}>{t('exercise.instructions').toUpperCase()}</Text>
      {instructions.length > 0 ? (
        instructions.map((instruction, index) => (
          <View key={`${index}-${instruction}`} style={s.instructionRow}>
            <Text style={s.instructionText}>{instruction}</Text>
          </View>
        ))
      ) : (
        <Text style={s.emptyText}>{t('exercise.noInstructions')}</Text>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  heroImage: {
    width: '100%',
    height: 270,
    backgroundColor: C.bgInput,
    borderRadius: 10,
    marginBottom: 16,
  },
  name: {
    color: C.textPrimary,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 30,
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  panel: {
    backgroundColor: C.bgCard,
    borderColor: C.border,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 14,
    padding: 14,
  },
  infoRow: {
    borderBottomColor: C.border,
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  infoLabel: {
    color: C.textMuted,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  infoValue: {
    color: C.textSecondary,
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: C.btnBg,
    borderRadius: 8,
    marginBottom: 22,
    paddingVertical: 14,
  },
  saveText: {
    color: C.btnText,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.6,
  },
  sectionTitle: {
    color: C.textMuted,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 12,
  },
  instructionRow: {
    backgroundColor: C.bgCard,
    borderColor: C.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
    padding: 12,
  },
  instructionText: {
    color: C.textSecondary,
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
  emptyText: {
    color: C.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
});
