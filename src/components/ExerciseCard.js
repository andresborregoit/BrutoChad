import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { C } from '../theme';
import { useLanguage } from '../i18n/LanguageContext';
import {
  translateExerciseField,
  translateExerciseName,
} from '../i18n/exerciseTranslations';

function ExerciseImage({ uri, style, fallbackSource }) {
  const [failed, setFailed] = useState(!uri);
  const { t } = useLanguage();

  useEffect(() => {
    setFailed(!uri);
  }, [uri]);

  if (failed && fallbackSource) {
    return (
      <Image
        source={fallbackSource}
        style={style}
        resizeMode="contain"
      />
    );
  }

  if (failed) {
    return (
      <View style={[style, s.placeholder]}>
        <Text style={s.placeholderMark}>BRUTO</Text>
        <Text style={s.placeholderText}>{t('exercise.noImage').toUpperCase()}</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={style}
      resizeMode="contain"
      onError={() => setFailed(true)}
    />
  );
}

export default function ExerciseCard({ exercise, onPress, onSave }) {
  const { language, t } = useLanguage();
  const name = translateExerciseName(exercise.name, language);
  const target = translateExerciseField(exercise.target || exercise.targetLabel, language);
  const bodyPart = translateExerciseField(exercise.bodyPart || exercise.bodyPartLabel, language);
  const equipment = translateExerciseField(exercise.equipment || exercise.equipmentLabel, language);

  return (
    <TouchableOpacity activeOpacity={0.86} style={s.card} onPress={() => onPress?.(exercise)}>
      <ExerciseImage uri={exercise.imageUrl} style={s.image} />
      <View style={s.content}>
        <Text style={s.name} numberOfLines={2}>{name}</Text>
        <View style={s.badges}>
          <Text style={s.badge}>{target}</Text>
          <Text style={s.badge}>{bodyPart}</Text>
          <Text style={s.badge}>{equipment}</Text>
        </View>
        <View style={s.footer}>
          <Text style={s.detail}>{t('exercise.viewDetail').toUpperCase()}</Text>
          {onSave && (
            <TouchableOpacity style={s.saveButton} onPress={() => onSave(exercise)}>
              <Text style={s.saveText}>{t('exercise.addShortRoutine').toUpperCase()}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export { ExerciseImage };

const s = StyleSheet.create({
  card: {
    backgroundColor: C.bgCard,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 188,
    backgroundColor: '#ffffff',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  placeholderMark: {
    color: C.textPrimary,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 3,
  },
  placeholderText: {
    color: C.textMuted,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 6,
  },
  content: {
    padding: 14,
  },
  name: {
    color: C.textPrimary,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  badge: {
    backgroundColor: C.accentDark,
    borderRadius: 4,
    color: C.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    textTransform: 'uppercase',
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detail: {
    color: C.textMuted,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  saveButton: {
    backgroundColor: C.btnBg,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  saveText: {
    color: C.btnText,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
