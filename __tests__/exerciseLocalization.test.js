const {
  etiquetaDificultad,
  etiquetaMusculo,
  etiquetaTipo,
  localizarEjercicio,
  traducirNombre,
} = require('../src/services/exerciseLocalization');

describe('exercise localization', () => {
  it('translates structured API values to Spanish labels', () => {
    expect(etiquetaMusculo('chest')).toBe('Pecho');
    expect(etiquetaDificultad('beginner')).toBe('Principiante');
    expect(etiquetaTipo('strength')).toBe('Fuerza');
  });

  it('translates known exercise names', () => {
    expect(traducirNombre('pushups')).toBe('Flexiones');
    expect(traducirNombre('barbell bench press')).toBe('Press de banca con barra');
  });

  it('localizes an API exercise without losing original data', () => {
    const localized = localizarEjercicio({
      name: 'pushups',
      muscle: 'chest',
      type: 'strength',
      difficulty: 'beginner',
      instructions: 'Keep your core tight. Repeat for the recommended amount of repetitions.',
    });

    expect(localized.nombre).toBe('Flexiones');
    expect(localized.musculo).toBe('Pecho');
    expect(localized.tipo).toBe('Fuerza');
    expect(localized.dificultad).toBe('Principiante');
    expect(localized.instrucciones).toContain('Mantené el core firme');
    expect(localized.name).toBe('pushups');
  });
});
