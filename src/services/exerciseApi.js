export const EXERCISE_API_BASE_URL = 'https://oss.exercisedb.dev';
export const EXERCISE_API_PATH = '/api/v1';

const EXERCISE_LIMIT = 30;

export const BODY_PARTS = [
  { key: 'all', label: 'Todos' },
  { key: 'chest', label: 'Pecho' },
  { key: 'back', label: 'Espalda' },
  { key: 'upper arms', label: 'Brazos' },
  { key: 'upper legs', label: 'Piernas' },
  { key: 'waist', label: 'Abdomen' },
  { key: 'shoulders', label: 'Hombros' },
];

const BODY_PART_LABELS = {
  back: 'Espalda',
  cardio: 'Cardio',
  chest: 'Pecho',
  'lower arms': 'Antebrazos',
  'lower legs': 'Pantorrillas',
  neck: 'Cuello',
  shoulders: 'Hombros',
  'upper arms': 'Brazos',
  'upper legs': 'Piernas',
  waist: 'Abdomen',
};

const TARGET_LABELS = {
  abs: 'Abdominales',
  biceps: 'Biceps',
  brachialis: 'Braquial',
  calves: 'Pantorrillas',
  delts: 'Deltoides',
  forearms: 'Antebrazos',
  glutes: 'Gluteos',
  hamstrings: 'Isquios',
  lats: 'Dorsales',
  pectorals: 'Pectorales',
  quads: 'Cuadriceps',
  triceps: 'Triceps',
  traps: 'Trapecio',
};

const EQUIPMENT_LABELS = {
  'assisted': 'Asistido',
  band: 'Banda',
  barbell: 'Barra',
  'body weight': 'Peso corporal',
  cable: 'Polea',
  dumbbell: 'Mancuerna',
  kettlebell: 'Kettlebell',
  leverage: 'Maquina',
  'medicine ball': 'Balon medicinal',
  'resistance band': 'Banda elastica',
  sled: 'Trineo',
  smith: 'Smith',
  'stability ball': 'Pelota',
  weighted: 'Con peso',
};

function capitalize(value) {
  const text = String(value || '').trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : 'No informado';
}

function labelFromMap(value, map) {
  const key = String(value || '').trim().toLowerCase();
  return map[key] || capitalize(value);
}

function normalizeInstructions(instructions) {
  if (Array.isArray(instructions)) {
    return instructions.filter(Boolean).map((instruction) => (
      String(instruction).replace(/^Step:(\d+)/i, 'Step $1.')
    ));
  }

  if (typeof instructions === 'string' && instructions.trim()) {
    return [instructions.trim().replace(/^Step:(\d+)/i, 'Step $1.')];
  }

  return [];
}

function pickImageUrl(raw) {
  return raw?.gifUrl || raw?.gifURL || raw?.imageUrl || raw?.imageURL || raw?.image || raw?.thumbnail || null;
}

function normalizeListValue(value) {
  if (Array.isArray(value)) return value[0];
  return value;
}

function normalizeExercise(raw, index = 0) {
  const bodyPart = normalizeListValue(raw?.bodyPart || raw?.bodypart || raw?.bodyParts || raw?.body_part);
  const target = normalizeListValue(raw?.target || raw?.targetMuscle || raw?.targetMuscles || raw?.muscle);
  const equipment = normalizeListValue(raw?.equipment || raw?.equipments || raw?.equipmentName);
  const id = raw?.id || raw?.exerciseId || raw?._id || `${raw?.name || 'exercise'}-${index}`;

  return {
    id: String(id),
    name: raw?.name || raw?.exerciseName || 'Ejercicio sin nombre',
    bodyPart: bodyPart || 'general',
    bodyPartLabel: labelFromMap(bodyPart, BODY_PART_LABELS),
    target: target || 'general',
    targetLabel: labelFromMap(target, TARGET_LABELS),
    equipment: equipment || 'sin equipo',
    equipmentLabel: labelFromMap(equipment, EQUIPMENT_LABELS),
    imageUrl: pickImageUrl(raw),
    instructions: normalizeInstructions(raw?.instructions || raw?.steps),
    raw,
  };
}

function unwrapExerciseList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.exercises)) return payload.exercises;
  return [];
}

function filterByBodyPart(exercises, bodyPart) {
  if (!bodyPart || bodyPart === 'all') return exercises;
  return exercises.filter((exercise) => exercise.bodyPart === bodyPart);
}

function buildUrl(path, params = {}) {
  const url = new URL(`${EXERCISE_API_BASE_URL}${EXERCISE_API_PATH}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
}

async function requestJson(path, params) {
  const response = await fetch(buildUrl(path, params));

  if (!response.ok) {
    throw new Error(`ExerciseDB respondio con estado ${response.status}`);
  }

  return response.json();
}

export async function fetchExercises(bodyPart = 'all') {
  const isAll = !bodyPart || bodyPart === 'all';
  const path = '/exercises';
  const params = isAll
    ? { limit: EXERCISE_LIMIT }
    : { bodyParts: bodyPart, limit: EXERCISE_LIMIT };

  const payload = await requestJson(path, params);
  const normalized = unwrapExerciseList(payload).map(normalizeExercise);
  return filterByBodyPart(normalized, bodyPart).slice(0, EXERCISE_LIMIT);
}

export async function fetchExerciseById(exerciseId) {
  const payload = await requestJson(`/exercises/${exerciseId}`);
  return normalizeExercise(payload?.data || payload);
}

export async function fetchExerciseByName(name) {
  const query = String(name || '').trim();
  if (!query) return null;

  const payload = await requestJson('/exercises', { name: query, limit: 10 });
  const exercises = unwrapExerciseList(payload).map(normalizeExercise);
  const exact = exercises.find((exercise) => (
    exercise.name.toLowerCase() === query.toLowerCase() && exercise.imageUrl
  ));

  return exact || exercises.find((exercise) => exercise.imageUrl) || null;
}
