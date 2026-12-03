# Grabaciones con tu voz real (override automático)

Para sustituir cualquier paso narrado del recorrido `/tour` por tu propia voz sin tocar código:

1. Graba el bloque con el texto del paso en `src/data/tour.ts` (p. ej. `que-hago-01`).
2. Guarda el archivo aquí con el **ID exacto del paso**:
   - `public/media/tour/dani/que-hago-01.mp3` (también admite `.m4a` o `.wav`).
3. Ejecuta en la raíz del proyecto:

```bash
npm run tour:audio
```

El generador detectará automáticamente tu grabación, actualizará `src/data/tour-audio.manifest.json` con `source: "dani-recording"` y el reproductor mostrará la insignia **«Dani (voz real)»** en ese paso.
