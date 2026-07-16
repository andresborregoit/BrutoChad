jest.mock('../src/services/firebase', () => ({
  db: { app: 'test-db' },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

jest.mock('firebase/firestore/lite', () => ({
  collection: jest.fn((db, ...path) => ({ db, path, type: 'collection' })),
  doc: jest.fn((db, ...path) => ({ db, path, type: 'doc' })),
  getDocs: jest.fn(),
  addDoc: jest.fn(),
  deleteDoc: jest.fn(),
  updateDoc: jest.fn(),
  serverTimestamp: jest.fn(() => 'SERVER_TIMESTAMP'),
}));

jest.mock('../src/services/exerciseApi', () => ({
  fetchExerciseByName: jest.fn(),
}));

const Firestore = require('firebase/firestore/lite');
const AsyncStorage = require('@react-native-async-storage/async-storage');
const { fetchExerciseByName } = require('../src/services/exerciseApi');
const {
  completarImagenRutina,
  eliminarEjercicioDeRutina,
  guardarEjercicioEnRutina,
  listarRutina,
  rutinaErrorMessage,
} = require('../src/services/rutinaService');

describe('rutina service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.getItem.mockResolvedValue(null);
    AsyncStorage.setItem.mockResolvedValue(undefined);
  });

  it('lists routine items from the authenticated user collection', async () => {
    Firestore.getDocs.mockResolvedValueOnce({
      docs: [
        { id: 'a1', data: () => ({ nombre: 'Press', musculo: 'Pecho' }) },
      ],
    });

    await expect(listarRutina('uid-1')).resolves.toEqual([
      { id: 'a1', nombre: 'Press', musculo: 'Pecho' },
    ]);

    expect(Firestore.collection).toHaveBeenCalledWith(
      { app: 'test-db' },
      'users',
      'uid-1',
      'rutina'
    );
  });

  it('does not query Firestore without a uid', async () => {
    await expect(listarRutina('')).resolves.toEqual([]);
    expect(Firestore.getDocs).not.toHaveBeenCalled();
  });

  it('saves a normalized exercise payload', async () => {
    Firestore.addDoc.mockResolvedValueOnce({ id: 'new-id' });

    await guardarEjercicioEnRutina('uid-2', {
      name: 'Push up',
      target: 'pectorals',
      targetLabel: 'Pectorales',
      bodyPart: 'chest',
      bodyPartLabel: 'Pecho',
      equipmentLabel: 'Peso corporal',
      instructions: ['Paso 1', 'Paso 2'],
      imageUrl: 'https://example.com/push.gif',
    });

    expect(Firestore.addDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: ['users', 'uid-2', 'rutina'] }),
      expect.objectContaining({
        nombre: 'Push up',
        musculo: 'Pectorales',
        musculoKey: 'pectorals',
        tipo: 'Pecho',
        instrucciones: 'Paso 1 Paso 2',
        sourceName: 'Push up',
        sourceBodyPart: 'chest',
        sourceTarget: 'pectorals',
        sourceEquipment: 'Peso corporal',
        sourceInstructions: ['Paso 1', 'Paso 2'],
        guardadoEn: 'SERVER_TIMESTAMP',
      })
    );
  });

  it('throws a typed error when saving without a uid', async () => {
    await expect(guardarEjercicioEnRutina('', { name: 'Push up' })).rejects.toMatchObject({
      code: 'auth/no-user',
    });
    expect(Firestore.addDoc).not.toHaveBeenCalled();
  });

  it('falls back to local storage when Firestore denies listing', async () => {
    Firestore.getDocs.mockRejectedValueOnce({ code: 'permission-denied' });
    AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify([
      { id: 'local-1', nombre: 'Sentadilla' },
    ]));

    await expect(listarRutina('uid-local')).resolves.toEqual([
      { id: 'local-1', nombre: 'Sentadilla' },
    ]);
  });

  it('falls back to local storage when Firestore denies saving', async () => {
    Firestore.addDoc.mockRejectedValueOnce({ code: 'permission-denied' });
    AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify([]));

    await expect(guardarEjercicioEnRutina('uid-local', {
      name: 'Squat',
      targetLabel: 'Piernas',
      bodyPartLabel: 'Piernas',
      instructions: [],
    })).resolves.toMatchObject({ local: true });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'rutina:uid-local',
      expect.stringContaining('Squat')
    );
  });

  it('keeps the original item when image enrichment fails', async () => {
    const item = { id: 'r1', nombre: 'Unknown curl' };
    fetchExerciseByName.mockRejectedValueOnce(new Error('network'));

    await expect(completarImagenRutina('uid-3', item)).resolves.toBe(item);
    expect(Firestore.updateDoc).not.toHaveBeenCalled();
  });

  it('deletes routine items from the authenticated user document', async () => {
    Firestore.deleteDoc.mockResolvedValueOnce();

    await eliminarEjercicioDeRutina('uid-4', 'routine-id');

    expect(Firestore.doc).toHaveBeenCalledWith(
      { app: 'test-db' },
      'users',
      'uid-4',
      'rutina',
      'routine-id'
    );
    expect(Firestore.deleteDoc).toHaveBeenCalled();
  });

  it('formats firebase errors with their code', () => {
    expect(rutinaErrorMessage({ code: 'permission-denied' }, 'No se pudo guardar')).toBe(
      'No se pudo guardar. Firebase rechazo el acceso (permission-denied).'
    );
    expect(rutinaErrorMessage({ code: 'unavailable' }, 'No se pudo cargar')).toBe(
      'No se pudo cargar. Hay un problema de conexion con Firebase (unavailable).'
    );
  });
});
