const API_KEY = process.env.EXPO_PUBLIC_API_NINJAS_KEY;
const BASE_URL = 'https://api.api-ninjas.com/v1/exercises';

export const MUSCULOS = ['biceps','triceps','chest','back','shoulders','legs','abdominals'];

export async function fetchEjercicios(musculo = 'chest') {
  if (!API_KEY) {
    throw new Error('Falta configurar EXPO_PUBLIC_API_NINJAS_KEY');
  }

  const res = await fetch(`${BASE_URL}?muscle=${musculo}&limit=10`, {
    headers: { 'X-Api-Key': API_KEY },
  });
  if (!res.ok) throw new Error('Error al obtener ejercicios');
  return await res.json();
}
