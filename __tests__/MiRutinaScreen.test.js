import React from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';
import MiRutinaScreen from '../src/screens/MiRutinaScreen';
import {
  eliminarEjercicioDeRutina,
  listarRutina,
  completarImagenesRutina,
} from '../src/services/rutinaService';

jest.mock('@expo/vector-icons/Ionicons', () => 'Ionicons');

jest.mock('@react-navigation/native', () => {
  const React = require('react');

  return {
    useFocusEffect: (callback) => {
      React.useEffect(() => callback(), [callback]);
    },
  };
});

jest.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({ usuario: { uid: 'uid-1' } }),
}));

const mockShowActionFeedback = jest.fn();
jest.mock('../src/context/ActionFeedbackContext', () => ({
  useActionFeedback: () => ({ showActionFeedback: mockShowActionFeedback }),
}));

jest.mock('../src/i18n/LanguageContext', () => {
  const t = (key, params = {}) => ({
    'common.cancel': 'Cancelar',
    'common.delete': 'Eliminar',
    'common.error': 'Error',
    'common.noUser': 'Sin usuario',
    'common.retry': 'Reintentar',
    'routine.counter': `${params.count} ejercicio(s) en tu rutina`,
    'routine.deleteAccessibility': `Eliminar ejercicio ${params.name}`,
    'routine.deleteError': 'No se pudo eliminar el ejercicio',
    'routine.deleteMessage': `Eliminar "${params.name}"?`,
    'routine.deleteTitle': 'Eliminar',
    'routine.deletedMessage': `${params.name} se borro de tu rutina.`,
    'routine.deletedNotificationBody': `${params.name} removido de tu rutina`,
    'routine.deletedNotificationTitle': 'Eliminado',
    'routine.deletedTitle': 'Ejercicio eliminado',
    'routine.emptySubtitle': 'Agrega ejercicios desde ejercicios',
    'routine.emptyTitle': 'Rutina vacia',
    'routine.loadingError': 'No se pudo cargar la rutina',
    'routine.retryConnection': 'Revisa tu conexion y volve a intentar.',
  }[key] || key);

  return {
    useLanguage: () => ({
      language: 'es',
      t,
    }),
  };
});

jest.mock('../src/services/notifications', () => ({
  enviarNotificacion: jest.fn(() => Promise.resolve()),
}));

jest.mock('../src/services/rutinaService', () => ({
  completarImagenesRutina: jest.fn(),
  eliminarEjercicioDeRutina: jest.fn(),
  listarRutina: jest.fn(),
  rutinaErrorMessage: jest.fn((error, fallback) => fallback),
}));

const routineItem = {
  id: 'routine-1',
  sourceExerciseId: 'api-1',
  sourceName: 'routine test press',
  sourceBodyPart: 'chest',
  sourceTarget: 'pectorals',
  sourceEquipment: 'body weight',
  sourceInstructions: ['Step 1. Keep control.'],
  imageUrl: 'https://example.com/routine.gif',
};

async function renderScreen(navigation = { navigate: jest.fn() }) {
  let renderer;

  await act(async () => {
    renderer = TestRenderer.create(<MiRutinaScreen navigation={navigation} />);
  });
  await act(async () => {
    await Promise.resolve();
  });

  return renderer;
}

function findDeleteButton(renderer) {
  return renderer.root
    .findAllByType(TouchableOpacity)
    .find((node) => node.props.accessibilityLabel === 'Eliminar ejercicio routine test press');
}

function findRoutineCard(renderer) {
  const deleteButton = findDeleteButton(renderer);
  return renderer.root
    .findAllByType(TouchableOpacity)
    .find((node) => node !== deleteButton && node.props.onPress);
}

describe('MiRutinaScreen detail navigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    listarRutina.mockResolvedValue([routineItem]);
    completarImagenesRutina.mockResolvedValue([routineItem]);
    eliminarEjercicioDeRutina.mockResolvedValue();
  });

  afterEach(() => {
    Alert.alert.mockRestore();
  });

  it('opens exercise detail from a routine card with the routine source flag', async () => {
    const navigation = { navigate: jest.fn() };
    const renderer = await renderScreen(navigation);

    act(() => {
      findRoutineCard(renderer).props.onPress();
    });

    expect(navigation.navigate).toHaveBeenCalledWith('Ejercicios', {
      screen: 'ExerciseDetail',
      params: {
        exercise: expect.objectContaining({
          id: 'api-1',
          name: 'routine test press',
        }),
        fromRoutine: true,
      },
    });
  });

  it('deletes from the delete button without opening detail', async () => {
    const navigation = { navigate: jest.fn() };
    const renderer = await renderScreen(navigation);
    const stopPropagation = jest.fn();

    act(() => {
      findDeleteButton(renderer).props.onPress({ stopPropagation });
    });

    expect(stopPropagation).toHaveBeenCalled();
    expect(navigation.navigate).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalledWith(
      'Eliminar',
      'Eliminar "routine test press"?',
      expect.any(Array)
    );

    const deleteAction = Alert.alert.mock.calls[0][2].find((option) => option.style === 'destructive');
    await act(async () => {
      await deleteAction.onPress();
    });

    expect(eliminarEjercicioDeRutina).toHaveBeenCalledWith('uid-1', 'routine-1');
    expect(navigation.navigate).not.toHaveBeenCalled();
    expect(mockShowActionFeedback).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Ejercicio eliminado',
    }));
  });
});
