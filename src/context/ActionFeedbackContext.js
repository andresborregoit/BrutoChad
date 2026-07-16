import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';

const FEEDBACK_DURATION_MS = 2000;
const ActionFeedbackContext = createContext(null);

export function ActionFeedbackProvider({ children }) {
  const [feedback, setFeedback] = useState(null);
  const timeoutRef = useRef(null);

  const clearHideTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const hideFeedback = useCallback(() => {
    clearHideTimer();
    setFeedback(null);
  }, [clearHideTimer]);

  const showActionFeedback = useCallback(({ title, message }) => {
    clearHideTimer();
    setFeedback({ title, message });
    timeoutRef.current = setTimeout(() => {
      setFeedback(null);
      timeoutRef.current = null;
    }, FEEDBACK_DURATION_MS);
  }, [clearHideTimer]);

  useEffect(() => clearHideTimer, [clearHideTimer]);

  return (
    <ActionFeedbackContext.Provider value={{ showActionFeedback }}>
      {children}
      <Modal
        animationType="fade"
        onRequestClose={hideFeedback}
        statusBarTranslucent
        transparent
        visible={Boolean(feedback)}
      >
        <View style={s.overlay}>
          <View
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            accessible
            style={s.card}
          >
            <Text style={s.title}>{feedback?.title}</Text>
            {!!feedback?.message && <Text style={s.message}>{feedback.message}</Text>}
          </View>
        </View>
      </Modal>
    </ActionFeedbackContext.Provider>
  );
}

export function useActionFeedback() {
  const context = useContext(ActionFeedbackContext);
  if (!context) {
    throw new Error('useActionFeedback debe usarse dentro de ActionFeedbackProvider');
  }
  return context;
}

const s = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.34)',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: C.bgCard,
    borderColor: C.borderLight,
    borderRadius: 8,
    borderWidth: 1,
    maxWidth: 360,
    paddingHorizontal: 18,
    paddingVertical: 16,
    width: '100%',
  },
  title: {
    color: C.textPrimary,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  message: {
    color: C.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
    textAlign: 'center',
  },
});
