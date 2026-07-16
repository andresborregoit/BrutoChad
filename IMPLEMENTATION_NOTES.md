# Implementacion ExerciseDB

## API usada

La app usa ExerciseDB Free mediante `src/services/exerciseApi.js`.

La constante principal es:

```js
export const EXERCISE_API_BASE_URL = 'https://oss.exercisedb.dev';
export const EXERCISE_API_PATH = '/api/v1';
```

La URL sugerida `https://exercisedb-api.vercel.app/api/v1` fue probada el 14 de junio de 2026 y respondio `Payment required / DEPLOYMENT_DISABLED`, por eso el host queda centralizado para cambiarlo rapido si ExerciseDB vuelve a mover el endpoint.

## Archivos creados

- `src/services/exerciseApi.js`: servicio con `fetch` nativo, URL base, filtros, normalizacion de campos e imagenes.
- `src/components/ExerciseCard.js`: card reutilizable con imagen/GIF y placeholder.
- `src/components/ExerciseList.js`: lista de ejercicios y filtros por parte del cuerpo.
- `src/components/ExerciseDetail.js`: detalle visual con imagen grande, metadata e instrucciones.
- `src/screens/ExerciseDetailScreen.js`: pantalla detalle conectada a navegacion y guardado en rutina.
- `src/navigation/ExerciseNavigator.js`: stack interno para la pestaña Ejercicios.
- `IMPLEMENTATION_NOTES.md`: esta documentacion.

## Archivos modificados

- `src/screens/HomeScreen.js`: reemplazada la API Ninjas por ExerciseDB y agregados estados loading, error, empty y reintento.
- `src/navigation/AppNavigator.js`: la pestaña Ejercicios ahora usa un stack lista-detalle.
- `src/screens/MiRutinaScreen.js`: si el ejercicio guardado trae `imageUrl`, se muestra esa imagen remota.

## Como correr la app

```bash
npm install
npm start
```

Para tunnel:

```bash
npm run tunnel
```

Para tests:

```bash
npm test
```

## Si la API cambia

Cambiar solo las constantes en `src/services/exerciseApi.js`.

Si el proveedor nuevo devuelve otros campos, ajustar:

- `pickImageUrl`
- `normalizeExercise`
- `unwrapExerciseList`

La pantalla queda preparada para `gifUrl`, `imageUrl`, `image`, `thumbnail`, arrays de instrucciones y respuestas envueltas en `data`, `results` o `exercises`.

## Mejoras futuras

- Buscador por nombre.
- Filtros combinados por musculo y equipamiento.
- Cache local con AsyncStorage.
- Traduccion mas completa de instrucciones.
- Pantalla de favoritos o historial de ejercicios vistos.
