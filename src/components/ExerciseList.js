import React from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import ExerciseCard from './ExerciseCard';
import { BODY_PARTS } from '../services/exerciseApi';
import { filterExercisesBySearch } from '../services/exerciseSearch';
import { C } from '../theme';
import { useLanguage } from '../i18n/LanguageContext';
import { translateExerciseField } from '../i18n/exerciseTranslations';

export default function ExerciseList({
  exercises,
  selectedBodyPart,
  searchQuery = '',
  onSearchQueryChange,
  onBodyPartChange,
  onExercisePress,
  onSaveExercise,
}) {
  const { language, t } = useLanguage();
  const visibleExercises = filterExercisesBySearch(exercises, searchQuery, language);

  return (
    <View style={s.wrapper}>
      <View style={s.searchBox}>
        <Ionicons name="search-outline" size={18} color={C.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={onSearchQueryChange}
          placeholder={t('exercise.searchPlaceholder')}
          placeholderTextColor={C.textMuted}
          style={s.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>

      <Text style={s.label}>{t('exercise.bodyPart')}</Text>
      <FlatList
        data={BODY_PARTS}
        horizontal
        style={s.filtersList}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        contentContainerStyle={s.filters}
        renderItem={({ item }) => {
          const selected = selectedBodyPart === item.key;
          return (
            <TouchableOpacity
              style={[s.filterButton, selected && s.filterButtonOn]}
              onPress={() => onBodyPartChange(item.key)}
              activeOpacity={0.75}
            >
              <Text style={[s.filterText, selected && s.filterTextOn]}>
                {translateExerciseField(item.key === 'all' ? 'all' : item.key, language).toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <FlatList
        data={visibleExercises}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ExerciseCard
            exercise={item}
            onPress={onExercisePress}
            onSave={onSaveExercise}
          />
        )}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={(
          <View style={s.emptySearch}>
            <Text style={s.emptySearchTitle}>{t('exercise.noResults')}</Text>
            <Text style={s.emptySearchText}>{t('exercise.tryAnotherSearch')}</Text>
          </View>
        )}
        contentContainerStyle={s.list}
      />
    </View>
  );
}

const s = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: C.bgInput,
    borderColor: C.borderLight,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 46,
    marginBottom: 14,
    paddingHorizontal: 14,
  },
  searchInput: {
    color: C.textPrimary,
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    paddingVertical: 10,
  },
  label: {
    color: C.textSecondary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  filters: {
    alignItems: 'center',
    paddingBottom: 16,
    paddingTop: 2,
    paddingRight: 12,
  },
  filtersList: {
    flexGrow: 0,
    minHeight: 64,
  },
  filterButton: {
    alignItems: 'center',
    backgroundColor: C.bgInput,
    borderColor: C.borderLight,
    borderRadius: 7,
    borderWidth: 1,
    justifyContent: 'center',
    marginRight: 12,
    minHeight: 40,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  filterButtonOn: {
    backgroundColor: C.btnBg,
    borderColor: C.btnBg,
  },
  filterText: {
    color: C.textSecondary,
    fontSize: 10,
    fontWeight: '900',
    includeFontPadding: false,
    letterSpacing: 1.2,
    lineHeight: 14,
    textAlignVertical: 'center',
  },
  filterTextOn: {
    color: C.btnText,
  },
  list: {
    paddingBottom: 24,
  },
  emptySearch: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 64,
  },
  emptySearchTitle: {
    color: C.textPrimary,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  emptySearchText: {
    color: C.textMuted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
});
