const { routineItemToExercise } = require('../src/services/routineExerciseAdapter');

describe('routine exercise adapter', () => {
  it('uses raw ExerciseDB fields when available', () => {
    const exercise = routineItemToExercise({
      id: 'routine-1',
      sourceExerciseId: 'api-1',
      sourceName: 'upward facing dog',
      sourceBodyPart: 'back',
      sourceTarget: 'spine',
      sourceEquipment: 'body weight',
      sourceInstructions: [
        'Lie face down on the floor with your legs extended behind you.',
      ],
      imageUrl: 'https://example.com/dog.gif',
    });

    expect(exercise).toMatchObject({
      id: 'api-1',
      name: 'upward facing dog',
      bodyPart: 'back',
      target: 'spine',
      equipment: 'body weight',
      imageUrl: 'https://example.com/dog.gif',
    });
    expect(exercise.instructions).toEqual([
      'Lie face down on the floor with your legs extended behind you.',
    ]);
  });

  it('falls back safely for legacy saved routine items', () => {
    const exercise = routineItemToExercise({
      id: 'legacy-1',
      nombre: 'Sentadilla',
      tipo: 'Piernas',
      musculo: 'Cuadriceps',
      equipment: 'Peso corporal',
      instrucciones: 'Step 1. Keep your back straight. Step 2. Return to the starting position.',
    });

    expect(exercise).toMatchObject({
      id: 'legacy-1',
      name: 'Sentadilla',
      bodyPart: 'Piernas',
      target: 'Cuadriceps',
      equipment: 'Peso corporal',
    });
    expect(exercise.instructions).toEqual([
      'Step 1. Keep your back straight.',
      'Step 2. Return to the starting position.',
    ]);
  });
});
