const { getTranslation, normalizeLanguage } = require('../src/i18n/translations');
const {
  translateExerciseField,
  translateExerciseInstruction,
  translateExerciseName,
  translateExerciseValue,
  translateInstructions,
} = require('../src/i18n/exerciseTranslations');

describe('i18n translations', () => {
  it('defaults unsupported languages to Spanish', () => {
    expect(normalizeLanguage('fr')).toBe('es');
    expect(getTranslation('fr', 'nav.detail')).toBe('Detalle');
  });

  it('translates common ExerciseDB fields in both directions', () => {
    expect(translateExerciseValue('body weight', 'es')).toBe('Peso corporal');
    expect(translateExerciseField('Peso corporal', 'en')).toBe('Body weight');
    expect(translateExerciseValue('upper legs', 'es')).toBe('Piernas superiores');
    expect(translateExerciseValue('ez barbell', 'es')).toBe('Barra EZ');
    expect(translateExerciseField('Máquina de palanca', 'en')).toBe('Leverage machine');
  });

  it('translates known exercise names and keeps unknown names as fallback', () => {
    expect(translateExerciseName('upward facing dog', 'es')).toBe('Perro boca arriba');
    expect(translateExerciseName('sentadilla', 'en')).toBe('Squat');
    expect(translateExerciseName('lat pulldown', 'es')).toBe('Jalón al pecho');
    expect(translateExerciseName('unknown api movement', 'es')).toBe('unknown api movement');
  });

  it('translates known instruction sentences as complete sentences', () => {
    expect(translateExerciseInstruction(
      'Step 1. Lie face down on the floor with your legs extended behind you.',
      'es',
      0
    )).toBe('Paso 1. Acuéstate boca abajo en el suelo con las piernas extendidas detrás de ti.');

    expect(translateExerciseInstruction(
      'Step 2. Place your hands on the floor next to your lower ribs, fingers pointing forward.',
      'es',
      1
    )).toBe('Paso 2. Coloca las manos en el suelo junto a las costillas inferiores, con los dedos apuntando hacia adelante.');
  });

  it('does not partially translate unknown instruction sentences', () => {
    const translated = translateExerciseInstruction('Step 1. Lie face down and Breathe.', 'es', 0);

    expect(translated).toBe('Paso 1. Lie face down and Breathe.');
    expect(translated).not.toContain('Acuéstate boca abajo');
    expect(translated).not.toContain('Respira');
  });

  it('returns original API instructions in English', () => {
    expect(translateInstructions([
      'Lie face down on the floor with your legs extended behind you.',
    ], 'en')).toEqual([
      'Step 1. Lie face down on the floor with your legs extended behind you.',
    ]);
  });
});
