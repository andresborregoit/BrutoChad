const MUSCLE_LABELS = {
  biceps: 'Biceps',
  triceps: 'Triceps',
  chest: 'Pecho',
  back: 'Espalda',
  shoulders: 'Hombros',
  legs: 'Piernas',
  abdominals: 'Abdomen',
};

const DIFFICULTY_LABELS = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  expert: 'Avanzado',
};

const TYPE_LABELS = {
  cardio: 'Cardio',
  olympic_weightlifting: 'Levantamiento olimpico',
  plyometrics: 'Pliometria',
  powerlifting: 'Powerlifting',
  strength: 'Fuerza',
  stretching: 'Estiramiento',
  strongman: 'Strongman',
};

const NAME_TRANSLATIONS = {
  'barbell bench press': 'Press de banca con barra',
  'bench press': 'Press de banca',
  'pushups': 'Flexiones',
  'push-ups': 'Flexiones',
  'pullups': 'Dominadas',
  'pull-ups': 'Dominadas',
  'chinups': 'Dominadas supinas',
  'squat': 'Sentadilla',
  'bodyweight squat': 'Sentadilla con peso corporal',
  'lunges': 'Zancadas',
  'plank': 'Plancha',
  'situps': 'Abdominales',
  'sit-ups': 'Abdominales',
  'crunches': 'Crunch abdominal',
  'dips': 'Fondos',
  'mountain climbers': 'Escaladores',
  'burpees': 'Burpees',
  'muscle up': 'Muscle up',
  'handstand push up': 'Flexion vertical',
  'front lever': 'Front lever',
  'l-sit': 'L-sit',
  'pistol squat': 'Sentadilla pistol',
  'bicep curl': 'Curl de biceps',
  'tricep extension': 'Extension de triceps',
  'shoulder press': 'Press de hombros',
  'deadlift': 'Peso muerto',
  'row': 'Remo',
};

const INSTRUCTION_REPLACEMENTS = [
  ['Stand with your feet', 'Parate con los pies'],
  ['Keep your back straight', 'Mantené la espalda recta'],
  ['Keep your core tight', 'Mantené el core firme'],
  ['lower your body', 'baja el cuerpo'],
  ['raise your body', 'sube el cuerpo'],
  ['return to the starting position', 'vuelve a la posicion inicial'],
  ['Repeat for the recommended amount of repetitions', 'Repite por la cantidad indicada de repeticiones'],
  ['Hold the position', 'Mantené la posicion'],
  ['Do not lock your elbows', 'No bloquees los codos'],
  ['Breathe', 'Respira'],
];

const MUSCLE_IMAGES = {
  biceps: require('../assets/exercises/biceps.png'),
  triceps: require('../assets/exercises/triceps.png'),
  chest: require('../assets/exercises/chest.png'),
  back: require('../assets/exercises/back.png'),
  shoulders: require('../assets/exercises/shoulders.png'),
  legs: require('../assets/exercises/legs.png'),
  abdominals: require('../assets/exercises/abdominals.png'),
};

function normalizeKey(value) {
  return String(value || '').trim().toLowerCase();
}

function resolveMuscleKey(value) {
  const key = normalizeKey(value);
  const fromLabel = Object.entries(MUSCLE_LABELS).find(([, label]) => normalizeKey(label) === key);
  return fromLabel?.[0] || key;
}

export function etiquetaMusculo(musculo) {
  return MUSCLE_LABELS[normalizeKey(musculo)] || musculo || 'General';
}

export function etiquetaDificultad(dificultad) {
  return DIFFICULTY_LABELS[normalizeKey(dificultad)] || dificultad || 'Sin nivel';
}

export function etiquetaTipo(tipo) {
  return TYPE_LABELS[normalizeKey(tipo)] || tipo || 'Ejercicio';
}

export function traducirNombre(nombre) {
  const key = normalizeKey(nombre);
  return NAME_TRANSLATIONS[key] || nombre || 'Ejercicio';
}

export function traducirInstrucciones(instrucciones) {
  if (!instrucciones) return 'Instrucciones no disponibles.';

  return INSTRUCTION_REPLACEMENTS.reduce(
    (texto, [original, reemplazo]) => texto.split(original).join(reemplazo),
    instrucciones
  );
}

export function imagenDeEjercicio(ejercicio) {
  const key = resolveMuscleKey(ejercicio?.musculoKey || ejercicio?.muscle || ejercicio?.imagenKey || ejercicio?.musculo);
  return MUSCLE_IMAGES[key] || MUSCLE_IMAGES.chest;
}

export function localizarEjercicio(ejercicio) {
  return {
    ...ejercicio,
    nombre: traducirNombre(ejercicio.name),
    musculo: etiquetaMusculo(ejercicio.muscle),
    musculoKey: ejercicio.muscle,
    tipo: etiquetaTipo(ejercicio.type),
    dificultad: etiquetaDificultad(ejercicio.difficulty),
    instrucciones: traducirInstrucciones(ejercicio.instructions),
  };
}
