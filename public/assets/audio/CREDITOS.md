# Créditos de audio

Registro obligatorio de cada archivo de audio usado en la app (PRD, sección 5.6).

**Estado actual:** todos los efectos y la música son **provisionales**, sintetizados en tiempo real con Web Audio API (`src/player/audio.js`). No hay archivos de terceros todavía.

Para sustituir un sonido por uno real:
1. Descárgalo de una biblioteca con licencia que permita el uso (Pixabay Audio, Freesound CC0 o CC-BY, YouTube Audio Library, Mixkit, Zapsplat, o una librería de pago con licencia comercial).
2. Guárdalo en `public/assets/audio/sfx/` (MP3 128–160 kbps o OGG).
3. En `manifest.json`, pon su ruta en `file` y `placeholder: false`.
4. Añade una fila a esta tabla.

| ID | Archivo | Descripción | Fuente | URL | Autor | Licencia | Atribución requerida |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | — |

No se permiten fragmentos de canciones comerciales, audios de películas, series o TV, voces de personas reales, ni «sonidos de tendencia» de redes sociales cuyo origen tenga derechos.
