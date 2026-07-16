const { filterExercisesBySearch } = require('../src/services/exerciseSearch');

const exercises = [
  {
    id: '1',
    name: 'Push up',
    targetLabel: 'Pectorales',
    bodyPartLabel: 'Pecho',
    equipmentLabel: 'Peso corporal',
  },
  {
    id: '2',
    name: 'Dumbbell curl',
    targetLabel: 'Biceps',
    bodyPartLabel: 'Brazos',
    equipmentLabel: 'Mancuerna',
  },
  {
    id: '3',
    name: 'Pull up',
    targetLabel: 'Dorsales',
    bodyPartLabel: 'Espalda',
    equipmentLabel: 'Barra',
  },
];

describe('exercise search', () => {
  it('returns all exercises when the query is empty', () => {
    expect(filterExercisesBySearch(exercises, '')).toBe(exercises);
    expect(filterExercisesBySearch(exercises, '   ')).toBe(exercises);
  });

  it('filters exercises by name', () => {
    expect(filterExercisesBySearch(exercises, 'curl')).toEqual([exercises[1]]);
  });

  it('filters exercises by muscle, body part, or equipment', () => {
    expect(filterExercisesBySearch(exercises, 'espalda')).toEqual([exercises[2]]);
    expect(filterExercisesBySearch(exercises, 'mancuerna')).toEqual([exercises[1]]);
  });
});
