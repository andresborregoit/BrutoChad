import { normalizeInstructionList } from '../i18n/exerciseTranslations';

export function routineItemToExercise(item = {}) {
  const name = item.sourceName || item.nombre || 'Ejercicio sin nombre';
  const bodyPart = item.sourceBodyPart || item.bodyPart || item.tipo || 'general';
  const target = item.sourceTarget || item.target || item.musculoKey || item.musculo || 'general';
  const equipment = item.sourceEquipment || item.equipment || 'No informado';
  const instructionsSource = item.sourceInstructions || item.instructions || item.instrucciones || [];

  return {
    id: String(item.sourceExerciseId || item.exerciseId || item.id || name),
    name,
    bodyPart,
    bodyPartLabel: item.bodyPartLabel || item.tipo || bodyPart,
    target,
    targetLabel: item.targetLabel || item.musculo || target,
    equipment,
    equipmentLabel: item.equipmentLabel || item.equipment || equipment,
    imageUrl: item.imageUrl || '',
    instructions: normalizeInstructionList(instructionsSource),
    raw: item.raw || item,
  };
}
