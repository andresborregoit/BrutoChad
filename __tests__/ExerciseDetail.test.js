import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';
import ExerciseDetail from '../src/components/ExerciseDetail';

jest.mock('../src/i18n/LanguageContext', () => ({
  useLanguage: () => ({
    language: 'es',
    t: (key) => ({
      'exercise.addToRoutine': 'Agregar a mi rutina',
      'exercise.bodyPart': 'Parte del cuerpo',
      'exercise.targetMuscle': 'Musculo objetivo',
      'exercise.equipment': 'Equipamiento',
      'exercise.instructions': 'Instrucciones',
      'exercise.noInstructions': 'Sin instrucciones',
      'exercise.noImage': 'Sin imagen',
    }[key] || key),
  }),
}));

const exercise = {
  id: 'exercise-1',
  name: 'test press',
  bodyPart: 'chest',
  target: 'pectorals',
  equipment: 'body weight',
  imageUrl: 'https://example.com/test.gif',
  instructions: ['Step 1. Keep control.'],
};

function renderDetail(props = {}) {
  let renderer;
  act(() => {
    renderer = TestRenderer.create(<ExerciseDetail exercise={exercise} {...props} />);
  });
  return renderer;
}

function hasText(renderer, text) {
  return renderer.root
    .findAllByType(Text)
    .some((node) => node.props.children === text);
}

describe('ExerciseDetail', () => {
  it('shows the add-to-routine button by default and keeps its action', () => {
    const onSave = jest.fn();
    const renderer = renderDetail({ onSave });

    expect(hasText(renderer, 'AGREGAR A MI RUTINA')).toBe(true);

    act(() => {
      renderer.root.findByType(TouchableOpacity).props.onPress();
    });

    expect(onSave).toHaveBeenCalledWith(exercise);
  });

  it('hides the add-to-routine button when requested', () => {
    const renderer = renderDetail({ onSave: jest.fn(), showSaveButton: false });

    expect(hasText(renderer, 'AGREGAR A MI RUTINA')).toBe(false);
    expect(renderer.root.findAllByType(TouchableOpacity)).toHaveLength(0);
  });
});
