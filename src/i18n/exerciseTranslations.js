import { DEFAULT_LANGUAGE, normalizeLanguage } from './translations';

function normalizeLookupKey(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function normalizeInstructionKey(value) {
  return normalizeLookupKey(value)
    .replace(/[“”]/g, '"')
    .replace(/[’]/g, "'")
    .replace(/[.,;:!?]+$/g, '');
}

function buildLookup(entries) {
  return entries.reduce((lookup, entry) => {
    entry.aliases.forEach((alias) => {
      lookup[normalizeLookupKey(alias)] = {
        es: entry.es,
        en: entry.en,
      };
    });
    return lookup;
  }, {});
}

function buildInstructionLookup(entries) {
  return entries.reduce((lookup, entry) => {
    entry.aliases.forEach((alias) => {
      lookup[normalizeInstructionKey(alias)] = {
        es: entry.es,
        en: entry.en,
      };
    });
    return lookup;
  }, {});
}

const FIELD_TRANSLATIONS = buildLookup([
  { aliases: ['all', 'todos'], es: 'Todos', en: 'All' },
  { aliases: ['back', 'espalda'], es: 'Espalda', en: 'Back' },
  { aliases: ['chest', 'pecho'], es: 'Pecho', en: 'Chest' },
  { aliases: ['upper legs', 'piernas superiores'], es: 'Piernas superiores', en: 'Upper legs' },
  { aliases: ['lower legs', 'piernas inferiores'], es: 'Piernas inferiores', en: 'Lower legs' },
  { aliases: ['upper arms', 'brazos superiores'], es: 'Brazos superiores', en: 'Upper arms' },
  { aliases: ['lower arms', 'forearms', 'antebrazos'], es: 'Antebrazos', en: 'Lower arms' },
  { aliases: ['arms', 'brazos'], es: 'Brazos', en: 'Arms' },
  { aliases: ['legs', 'piernas'], es: 'Piernas', en: 'Legs' },
  { aliases: ['shoulders', 'hombros'], es: 'Hombros', en: 'Shoulders' },
  { aliases: ['waist', 'cintura', 'abdomen'], es: 'Cintura', en: 'Waist' },
  { aliases: ['cardio'], es: 'Cardio', en: 'Cardio' },
  { aliases: ['neck', 'cuello'], es: 'Cuello', en: 'Neck' },
  { aliases: ['spine', 'columna'], es: 'Columna', en: 'Spine' },
  { aliases: ['abs', 'abdominals', 'abdominales'], es: 'Abdominales', en: 'Abs' },
  { aliases: ['biceps', 'bíceps'], es: 'Bíceps', en: 'Biceps' },
  { aliases: ['brachialis', 'braquial'], es: 'Braquial', en: 'Brachialis' },
  { aliases: ['calves', 'pantorrillas'], es: 'Pantorrillas', en: 'Calves' },
  { aliases: ['delts', 'deltoides'], es: 'Deltoides', en: 'Delts' },
  { aliases: ['glutes', 'glúteos', 'gluteos'], es: 'Glúteos', en: 'Glutes' },
  { aliases: ['hamstrings', 'isquios'], es: 'Isquios', en: 'Hamstrings' },
  { aliases: ['lats', 'dorsales'], es: 'Dorsales', en: 'Lats' },
  { aliases: ['pectorals', 'pectorales'], es: 'Pectorales', en: 'Pectorals' },
  { aliases: ['quads', 'cuádriceps', 'cuadriceps'], es: 'Cuádriceps', en: 'Quads' },
  { aliases: ['triceps', 'tríceps'], es: 'Tríceps', en: 'Triceps' },
  { aliases: ['traps', 'trapecio'], es: 'Trapecio', en: 'Traps' },
  { aliases: ['assisted', 'asistido'], es: 'Asistido', en: 'Assisted' },
  { aliases: ['band', 'banda'], es: 'Banda', en: 'Band' },
  { aliases: ['barbell', 'barra'], es: 'Barra', en: 'Barbell' },
  { aliases: ['body weight', 'peso corporal'], es: 'Peso corporal', en: 'Body weight' },
  { aliases: ['cable', 'polea'], es: 'Polea', en: 'Cable' },
  { aliases: ['dumbbell', 'mancuerna'], es: 'Mancuerna', en: 'Dumbbell' },
  { aliases: ['ez barbell', 'ez-barbell', 'barra ez'], es: 'Barra EZ', en: 'EZ barbell' },
  { aliases: ['kettlebell', 'pesa rusa'], es: 'Pesa rusa', en: 'Kettlebell' },
  { aliases: ['leverage', 'leverage machine', 'machine', 'máquina', 'maquina', 'máquina de palanca'], es: 'Máquina de palanca', en: 'Leverage machine' },
  { aliases: ['medicine ball', 'balón medicinal', 'balon medicinal'], es: 'Balón medicinal', en: 'Medicine ball' },
  { aliases: ['resistance band', 'banda elástica', 'banda elastica'], es: 'Banda elástica', en: 'Resistance band' },
  { aliases: ['sled', 'trineo'], es: 'Trineo', en: 'Sled' },
  { aliases: ['smith'], es: 'Smith', en: 'Smith' },
  { aliases: ['stability ball', 'pelota de estabilidad', 'pelota'], es: 'Pelota de estabilidad', en: 'Stability ball' },
  { aliases: ['weighted', 'con peso'], es: 'Con peso', en: 'Weighted' },
  { aliases: ['beginner', 'principiante'], es: 'Principiante', en: 'Beginner' },
  { aliases: ['intermediate', 'intermedio'], es: 'Intermedio', en: 'Intermediate' },
  { aliases: ['expert', 'advanced', 'avanzado'], es: 'Avanzado', en: 'Advanced' },
  { aliases: ['exercisedb'], es: 'ExerciseDB', en: 'ExerciseDB' },
  { aliases: ['no informado', 'not informed', 'sin equipo'], es: 'No informado', en: 'Not informed' },
  { aliases: ['general'], es: 'General', en: 'General' },
]);

const NAME_TRANSLATIONS = buildLookup([
  { aliases: ['upward facing dog', 'perro boca arriba'], es: 'Perro boca arriba', en: 'Upward facing dog' },
  { aliases: ['cable incline pushdown', 'empuje inclinado en polea'], es: 'Empuje inclinado en polea', en: 'Cable incline pushdown' },
  { aliases: ['push up', 'push ups', 'pushup', 'pushups', 'push-up', 'push-ups', 'flexión de brazos', 'flexion de brazos', 'flexiones'], es: 'Flexión de brazos', en: 'Push up' },
  { aliases: ['squat', 'squats', 'sentadilla', 'sentadillas'], es: 'Sentadilla', en: 'Squat' },
  { aliases: ['bench press', 'press de banca'], es: 'Press de banca', en: 'Bench press' },
  { aliases: ['barbell bench press', 'press de banca con barra'], es: 'Press de banca con barra', en: 'Barbell bench press' },
  { aliases: ['pull up', 'pull ups', 'pullup', 'pullups', 'pull-up', 'pull-ups', 'dominada', 'dominadas'], es: 'Dominada', en: 'Pull up' },
  { aliases: ['plank', 'plancha'], es: 'Plancha', en: 'Plank' },
  { aliases: ['sit up', 'sit ups', 'situp', 'situps', 'sit-up', 'sit-ups', 'abdominal', 'abdominales'], es: 'Abdominal', en: 'Sit up' },
  { aliases: ['lunge', 'lunges', 'estocada', 'estocadas', 'zancada', 'zancadas'], es: 'Estocada', en: 'Lunge' },
  { aliases: ['crunch', 'crunches', 'crunch abdominal'], es: 'Crunch abdominal', en: 'Crunch' },
  { aliases: ['shoulder press', 'press de hombros'], es: 'Press de hombros', en: 'Shoulder press' },
  { aliases: ['biceps curl', 'bicep curl', 'curl de bíceps', 'curl de biceps'], es: 'Curl de bíceps', en: 'Biceps curl' },
  { aliases: ['triceps extension', 'tricep extension', 'extensión de tríceps', 'extension de triceps'], es: 'Extensión de tríceps', en: 'Triceps extension' },
  { aliases: ['lat pulldown', 'jalón al pecho', 'jalon al pecho'], es: 'Jalón al pecho', en: 'Lat pulldown' },
  { aliases: ['leg press', 'prensa de piernas'], es: 'Prensa de piernas', en: 'Leg press' },
  { aliases: ['bodyweight squat', 'sentadilla con peso corporal'], es: 'Sentadilla con peso corporal', en: 'Bodyweight squat' },
  { aliases: ['chin up', 'chin ups', 'chinup', 'chinups', 'dominada supina', 'dominadas supinas'], es: 'Dominada supina', en: 'Chin up' },
  { aliases: ['dips', 'fondos'], es: 'Fondos', en: 'Dips' },
  { aliases: ['mountain climbers', 'escaladores'], es: 'Escaladores', en: 'Mountain climbers' },
  { aliases: ['burpees', 'burpee'], es: 'Burpees', en: 'Burpees' },
  { aliases: ['muscle up'], es: 'Muscle up', en: 'Muscle up' },
  { aliases: ['handstand push up', 'handstand push ups', 'flexión vertical', 'flexion vertical'], es: 'Flexión vertical', en: 'Handstand push up' },
  { aliases: ['front lever'], es: 'Front lever', en: 'Front lever' },
  { aliases: ['l-sit', 'l sit'], es: 'L-sit', en: 'L-sit' },
  { aliases: ['pistol squat', 'sentadilla pistol'], es: 'Sentadilla pistol', en: 'Pistol squat' },
  { aliases: ['deadlift', 'peso muerto'], es: 'Peso muerto', en: 'Deadlift' },
  { aliases: ['row', 'remo'], es: 'Remo', en: 'Row' },
]);

const INSTRUCTION_TRANSLATIONS = buildInstructionLookup([
  {
    aliases: ['Lie face down on the floor with your legs extended behind you.'],
    es: 'Acuéstate boca abajo en el suelo con las piernas extendidas detrás de ti.',
    en: 'Lie face down on the floor with your legs extended behind you.',
  },
  {
    aliases: ['Place your hands on the floor next to your lower ribs, fingers pointing forward.'],
    es: 'Coloca las manos en el suelo junto a las costillas inferiores, con los dedos apuntando hacia adelante.',
    en: 'Place your hands on the floor next to your lower ribs, fingers pointing forward.',
  },
  {
    aliases: ['Press your hands firmly into the floor and straighten your arms, lifting your torso and thighs off the ground.'],
    es: 'Presiona firmemente las manos contra el suelo y estira los brazos, levantando el torso y los muslos del suelo.',
    en: 'Press your hands firmly into the floor and straighten your arms, lifting your torso and thighs off the ground.',
  },
  {
    aliases: ['Roll your shoulders back and down, opening your chest and lifting your gaze towards the ceiling.'],
    es: 'Lleva los hombros hacia atrás y hacia abajo, abriendo el pecho y elevando la mirada hacia el techo.',
    en: 'Roll your shoulders back and down, opening your chest and lifting your gaze towards the ceiling.',
  },
  {
    aliases: ['Hold this position for a few breaths, then slowly lower your body back down to the starting position.'],
    es: 'Mantén esta posición durante algunas respiraciones y luego baja lentamente el cuerpo hasta la posición inicial.',
    en: 'Hold this position for a few breaths, then slowly lower your body back down to the starting position.',
  },
  {
    aliases: ['Repeat for the desired number of repetitions.'],
    es: 'Repite la cantidad de veces deseada.',
    en: 'Repeat for the desired number of repetitions.',
  },
  {
    aliases: ['Repeat for the recommended amount of repetitions.'],
    es: 'Repite la cantidad indicada de repeticiones.',
    en: 'Repeat for the recommended amount of repetitions.',
  },
  {
    aliases: ['Keep your core tight.'],
    es: 'Mantén el core firme.',
    en: 'Keep your core tight.',
  },
  {
    aliases: ['Keep your back straight.'],
    es: 'Mantén la espalda recta.',
    en: 'Keep your back straight.',
  },
  {
    aliases: ['Return to the starting position.'],
    es: 'Vuelve a la posición inicial.',
    en: 'Return to the starting position.',
  },
]);

const STEP_PREFIX_RE = /^\s*(Step|Paso)\s*:?\s*(\d+)\s*\.?\s*/i;

function splitInstructionString(instructions) {
  const text = String(instructions || '').trim();
  if (!text) return [];

  const withStepPrefix = text.split(/(?=\b(?:Step|Paso)\s*:?\s*\d+\s*\.?)/i).map((part) => part.trim()).filter(Boolean);
  if (withStepPrefix.length > 1) return withStepPrefix;

  return [text];
}

export function normalizeInstructionList(instructions) {
  if (Array.isArray(instructions)) {
    return instructions.flatMap((instruction) => splitInstructionString(instruction));
  }

  return splitInstructionString(instructions);
}

export function stripExerciseStepPrefix(value) {
  return String(value || '').replace(STEP_PREFIX_RE, '').trim();
}

function readStepNumber(value, fallbackIndex) {
  const match = String(value || '').match(STEP_PREFIX_RE);
  if (match?.[2]) return Number(match[2]);
  return Number.isInteger(fallbackIndex) ? fallbackIndex + 1 : null;
}

function formatInstructionStep(stepNumber, language) {
  if (!stepNumber) return '';
  return normalizeLanguage(language) === 'es' ? `Paso ${stepNumber}.` : `Step ${stepNumber}.`;
}

export function translateExerciseValue(value, language = DEFAULT_LANGUAGE) {
  const entry = FIELD_TRANSLATIONS[normalizeLookupKey(value)];
  return entry?.[normalizeLanguage(language)] || value || '';
}

export function translateExerciseField(value, language = DEFAULT_LANGUAGE) {
  return translateExerciseValue(value, language);
}

export function translateExerciseName(value, language = DEFAULT_LANGUAGE) {
  const entry = NAME_TRANSLATIONS[normalizeLookupKey(value)];
  return entry?.[normalizeLanguage(language)] || value || '';
}

export function translateInstruction(instruction, language = DEFAULT_LANGUAGE, index) {
  const normalizedLanguage = normalizeLanguage(language);
  const original = String(instruction || '').trim();
  if (!original) return '';

  const stepNumber = readStepNumber(original, index);
  const sourceText = stripExerciseStepPrefix(original);
  const entry = INSTRUCTION_TRANSLATIONS[normalizeInstructionKey(sourceText)];
  const translatedText = entry?.[normalizedLanguage] || sourceText;
  const stepLabel = formatInstructionStep(stepNumber, normalizedLanguage);

  return stepLabel ? `${stepLabel} ${translatedText}` : translatedText;
}

export function translateExerciseInstruction(instruction, language = DEFAULT_LANGUAGE, index) {
  return translateInstruction(instruction, language, index);
}

export function translateInstructions(instructions, language = DEFAULT_LANGUAGE) {
  return normalizeInstructionList(instructions)
    .map((instruction, index) => translateInstruction(instruction, language, index))
    .filter(Boolean);
}
