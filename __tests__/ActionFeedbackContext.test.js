import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';
import { ActionFeedbackProvider, useActionFeedback } from '../src/context/ActionFeedbackContext';

function Trigger() {
  const { showActionFeedback } = useActionFeedback();

  return (
    <TouchableOpacity
      onPress={() => showActionFeedback({
        title: 'Ejercicio agregado',
        message: 'Press se agrego a tu rutina.',
      })}
    >
      <Text>Mostrar feedback</Text>
    </TouchableOpacity>
  );
}

function hasText(testRenderer, text) {
  return testRenderer.root
    .findAllByType(Text)
    .some((node) => node.props.children === text);
}

describe('ActionFeedbackProvider', () => {
  let testRenderer;

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    if (testRenderer) {
      act(() => {
        testRenderer.unmount();
      });
      testRenderer = null;
    }
    jest.useRealTimers();
  });

  it('shows action feedback and hides it after 2 seconds', () => {
    act(() => {
      testRenderer = TestRenderer.create(
        <ActionFeedbackProvider>
          <Trigger />
        </ActionFeedbackProvider>
      );
    });

    act(() => {
      testRenderer.root.findByType(TouchableOpacity).props.onPress();
    });

    expect(hasText(testRenderer, 'Ejercicio agregado')).toBe(true);
    expect(hasText(testRenderer, 'Press se agrego a tu rutina.')).toBe(true);

    act(() => {
      jest.advanceTimersByTime(1999);
    });
    expect(hasText(testRenderer, 'Ejercicio agregado')).toBe(true);

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(hasText(testRenderer, 'Ejercicio agregado')).toBe(false);
  });
});
