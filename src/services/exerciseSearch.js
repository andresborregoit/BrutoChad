import {
  translateExerciseField,
  translateExerciseName,
} from '../i18n/exerciseTranslations';

function searchableText(exercise, language) {
  return [
    exercise?.name,
    translateExerciseName(exercise?.name, language),
    exercise?.targetLabel,
    exercise?.bodyPartLabel,
    exercise?.equipmentLabel,
    exercise?.target,
    exercise?.bodyPart,
    exercise?.equipment,
    translateExerciseField(exercise?.target || exercise?.targetLabel, language),
    translateExerciseField(exercise?.bodyPart || exercise?.bodyPartLabel, language),
    translateExerciseField(exercise?.equipment || exercise?.equipmentLabel, language),
  ].filter(Boolean).join(' ').toLowerCase();
}

export function filterExercisesBySearch(exercises, searchQuery, language = 'es') {
  const query = String(searchQuery || '').trim().toLowerCase();
  if (!query) return exercises;

  return exercises.filter((exercise) => searchableText(exercise, language).includes(query));
}
