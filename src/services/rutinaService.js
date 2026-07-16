import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore/lite';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from './firebase';
import { fetchExerciseByName } from './exerciseApi';

function rutinaCollection(uid) {
  return collection(db, 'users', uid, 'rutina');
}

function rutinaDoc(uid, id) {
  return doc(db, 'users', uid, 'rutina', id);
}

function assertUid(uid) {
  if (!uid) {
    const error = new Error('No se pudo identificar tu usuario');
    error.code = 'auth/no-user';
    throw error;
  }
}

function localRutinaKey(uid) {
  return `rutina:${uid}`;
}

function shouldUseLocalFallback(error) {
  return ['permission-denied', 'unauthenticated'].includes(error?.code);
}

function normalizeInstructions(instructions) {
  if (Array.isArray(instructions)) return instructions.filter(Boolean).join(' ');
  return instructions || '';
}

function normalizeInstructionArray(instructions) {
  if (Array.isArray(instructions)) return instructions.filter(Boolean).map(String);
  if (typeof instructions === 'string' && instructions.trim()) return [instructions.trim()];
  return [];
}

export function toRutinaPayload(exercise) {
  return {
    nombre: exercise?.name || 'Ejercicio sin nombre',
    musculo: exercise?.targetLabel || exercise?.target || 'No informado',
    musculoKey: exercise?.target || '',
    tipo: exercise?.bodyPartLabel || exercise?.bodyPart || 'No informado',
    dificultad: 'ExerciseDB',
    instrucciones: normalizeInstructions(exercise?.instructions),
    imageUrl: exercise?.imageUrl || '',
    equipment: exercise?.equipmentLabel || exercise?.equipment || 'No informado',
    sourceExerciseId: exercise?.id || '',
    sourceName: exercise?.name || '',
    sourceBodyPart: exercise?.bodyPart || exercise?.bodyPartLabel || '',
    sourceTarget: exercise?.target || exercise?.targetLabel || '',
    sourceEquipment: exercise?.equipment || exercise?.equipmentLabel || '',
    sourceInstructions: normalizeInstructionArray(exercise?.instructions),
    guardadoEn: serverTimestamp(),
  };
}

export function rutinaErrorMessage(error, fallback = 'No se pudo completar la operacion', language = 'es') {
  const code = error?.code || '';
  const message = error?.message || '';
  const english = language === 'en';

  if (code === 'auth/no-user' || code === 'permission-denied' || code === 'unauthenticated') {
    if (english) return `${fallback}. Firebase rejected access (${code || 'no code'}).`;
    return `${fallback}. Firebase rechazo el acceso (${code || 'sin codigo'}).`;
  }

  if (code === 'unavailable' || code === 'deadline-exceeded') {
    if (english) return `${fallback}. There is a Firebase connection problem (${code}).`;
    return `${fallback}. Hay un problema de conexion con Firebase (${code}).`;
  }

  if (code) return english ? `${fallback}. Firebase responded: ${code}.` : `${fallback}. Firebase respondio: ${code}.`;
  if (message) return `${fallback}. ${message}`;
  return fallback;
}

async function listarRutinaLocal(uid) {
  if (!uid) return [];

  const raw = await AsyncStorage.getItem(localRutinaKey(uid));
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function guardarRutinaLocal(uid, exercise) {
  assertUid(uid);

  const current = await listarRutinaLocal(uid);
  const item = {
    id: `local-${Date.now()}`,
    ...toRutinaPayload(exercise),
    guardadoEn: new Date().toISOString(),
  };

  await AsyncStorage.setItem(localRutinaKey(uid), JSON.stringify([item, ...current]));
  return { id: item.id, local: true };
}

async function eliminarRutinaLocal(uid, id) {
  assertUid(uid);

  const current = await listarRutinaLocal(uid);
  await AsyncStorage.setItem(
    localRutinaKey(uid),
    JSON.stringify(current.filter((item) => item.id !== id))
  );
}

export async function listarRutina(uid) {
  if (!uid) return [];

  try {
    const snap = await getDocs(rutinaCollection(uid));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    if (shouldUseLocalFallback(error)) return listarRutinaLocal(uid);
    throw error;
  }
}

export async function guardarEjercicioEnRutina(uid, exercise) {
  assertUid(uid);

  try {
    return await addDoc(rutinaCollection(uid), toRutinaPayload(exercise));
  } catch (error) {
    if (shouldUseLocalFallback(error)) return guardarRutinaLocal(uid, exercise);
    throw error;
  }
}

export async function eliminarEjercicioDeRutina(uid, id) {
  assertUid(uid);

  if (String(id || '').startsWith('local-')) {
    return eliminarRutinaLocal(uid, id);
  }

  try {
    return await deleteDoc(rutinaDoc(uid, id));
  } catch (error) {
    if (shouldUseLocalFallback(error)) return eliminarRutinaLocal(uid, id);
    throw error;
  }
}

export async function completarImagenRutina(uid, item) {
  if (!uid || item?.imageUrl || !item?.nombre) return item;

  try {
    const exercise = await fetchExerciseByName(item.nombre);
    if (!exercise?.imageUrl) return item;

    const patch = {
      imageUrl: exercise.imageUrl,
      musculo: item.musculo || exercise.targetLabel,
      musculoKey: item.musculoKey || exercise.target,
      tipo: item.tipo || exercise.bodyPartLabel,
      equipment: item.equipment || exercise.equipmentLabel,
      sourceExerciseId: item.sourceExerciseId || exercise.id,
      sourceName: item.sourceName || exercise.name,
      sourceBodyPart: item.sourceBodyPart || exercise.bodyPart,
      sourceTarget: item.sourceTarget || exercise.target,
      sourceEquipment: item.sourceEquipment || exercise.equipment,
      sourceInstructions: item.sourceInstructions || normalizeInstructionArray(exercise.instructions),
    };

    await updateDoc(rutinaDoc(uid, item.id), patch);
    return { ...item, ...patch };
  } catch {
    return item;
  }
}

export function completarImagenesRutina(uid, items) {
  return Promise.all(items.map((item) => completarImagenRutina(uid, item)));
}
