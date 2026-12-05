# CiberSeguro: capacitación básica en ciberseguridad

App web estática, responsive y sin login para enseñar **phishing, malware y ransomware** a público no técnico. Cada tema tiene una lectura breve con 3 infografías animadas, un reel animado 2D flat de 30 s en 4 actos (con subtítulos karaoke sincronizados con la voz, música y efectos) y un cuestionario de 6 preguntas con retroalimentación y una mini animación por pregunta.

El PRD completo está en [`docs/PRD.md`](docs/PRD.md).

## Ejecutar

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run build      # genera los documentos y la versión estática en dist/
npm run preview    # sirve dist/ para revisarla
```

`dist/` es un sitio estático: se puede publicar en cualquier hosting de archivos (IIS, Nginx, Netlify, GitHub Pages, SharePoint con archivos estáticos, etc.). Usa rutas relativas, así que funciona también dentro de una subcarpeta.

## Estructura

```
src/content/config.json              nombre de la app, organización y {{CANAL_REPORTE}}
src/content/{tema}/lectura.md        lectura breve (250–350 palabras)
src/content/{tema}/locucion.json     guion por actos: voz, dirección, acting, VFX y sonido
src/content/{tema}/quiz.json         6 preguntas, feedback por opción y explicación
src/anim/scenes/{tema}.js            animación de cada tema (GSAP + SVG)
src/graphics.js                      infografías animadas de las lecturas (`::: grafico {id}`)
src/quizArt.js                       mini animación por pregunta del cuestionario (acierto / error)
src/anim/rig.js                      personaje con expresiones paramétricas
src/anim/vfx.js                      catálogo de efectos (impact frame, glitch, shake…)
src/player/                          reproductor, voz y motor de audio
public/assets/audio/                 manifiesto de sonidos, créditos y voces finales
docs/                                PRD y documentos generados (guiones, locución, cuestionarios, lecturas)
scripts/build-docs.mjs               genera docs/ y valida las reglas del PRD
```

## Editar contenido

- **Canal de reporte:** cambia `CANAL_REPORTE` y `CANAL_REPORTE_CORTO` en `src/content/config.json`. Se aplica en lecturas, locución y subtítulos.
- **Textos:** edita los archivos de `src/content/` y ejecuta `npm run check`. El script valida número de palabras, duración estimada (30 ± 2,5 s; actos de 6 a 9,5 s), frases largas, coincidencias literales entre lectura y locución, y el formato del cuestionario.
- **Infografías:** en `lectura.md`, una línea `::: grafico {id}` inserta una infografía del catálogo de `src/graphics.js` (por ejemplo `phishing-anatomia`). Para crear una nueva, añade una entrada con `title`, `caption`, `html` y `animate`.
- **Documentos:** `npm run docs` regenera `docs/GUIONES.md`, `docs/LOCUCION.md`, `docs/CUESTIONARIOS.md` y `docs/LECTURAS.md`. No los edites a mano.

## Colocar las voces finales (fase 6)

1. Graba cada línea siguiendo `docs/LOCUCION.md` (texto, dirección, énfasis, pausas y pronunciación).
2. Exporta **un archivo por línea**, con el ID como nombre: `public/assets/audio/voz/{tema}/{ID}.mp3` (también se aceptan `.ogg`, `.wav` y `.m4a`). Mono, 64–96 kbps, sin silencio al inicio ni al final.
   - Ejemplo: `public/assets/audio/voz/phishing/vo-phishing-a1-01.mp3`
3. Recarga la app. La animación se **reajusta sola** a la duración real de cada grabación; no hay que tocar código. La etiqueta del reproductor muestra cuántas grabaciones finales detectó.

Mientras falte una grabación, esa línea usa la voz provisional del navegador (Web Speech API), cuya calidad depende del sistema. Con voz provisional, el subtítulo sigue las palabras que el navegador va diciendo y la animación espera a que termine cada línea, así que el reel puede durar algo más de 30 s si esa voz es lenta. Con grabaciones finales, dura exactamente lo que duren los audios.

Para normalizar el volumen de las voces con FFmpeg:

```bash
ffmpeg -i entrada.wav -af "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-16:TP=-1.5" -ac 1 -b:a 96k vo-phishing-a1-01.mp3
```

## Sustituir música y efectos

Ahora todos los efectos y la música son **provisionales**, sintetizados en tiempo real con Web Audio (sin archivos ni licencias de terceros). Para usar sonidos reales:

1. Descarga el sonido de una biblioteca con licencia que permita el uso: Pixabay Audio, Freesound (CC0 o CC-BY), YouTube Audio Library, Mixkit, Zapsplat o una librería de pago. Cada entrada del manifiesto trae términos de búsqueda en `search`.
2. Guárdalo en `public/assets/audio/sfx/`.
3. En `public/assets/audio/manifest.json`, pon `"file": "sfx/nombre.mp3"` y `"placeholder": false` en el efecto correspondiente (por ejemplo `boom`, `scratch`, `sadTrombone`).
4. Registra la fuente y la licencia en `public/assets/audio/CREDITOS.md`.

No uses audios de canciones comerciales, películas, series o «sonidos de tendencia» de redes cuyo origen tenga derechos.

La música de fondo es un secuenciador procedural a 120 BPM (`Music` en `src/player/audio.js`) que cambia por acto: intro, tensión, *breakdown* y *drop*. Para usar pistas reales habría que añadir su reproducción en `Player._music()`.

## Accesibilidad y privacidad

- Subtítulos activados por defecto y transcripción completa. Atajos: Espacio (play/pausa), C (subtítulos), M (silencio), ← → (actos).
- Respeta `prefers-reduced-motion` y tiene un interruptor propio: desactiva el *screen shake*, el *glitch*, los *impact frames* y los *smear frames*, y sustituye los *pops* por fundidos.
- Sin destellos de más de 3 por segundo. Contraste AA. Objetivos táctiles de 44 px.
- Sin login, sin analítica y sin datos personales. El progreso se guarda solo en `localStorage` (`ciberapp:v1`) y se puede borrar desde Preferencias.

## Scripts de revisión (desarrollo)

Con `npm run dev` activo y Google Chrome instalado:

```bash
node scripts/shots.mjs phishing 1,5,10,15,19 1280 800   # capturas de la animación en esos segundos
node scripts/shots.mjs malware 3,8 390 844 shots reduce  # móvil vertical con movimiento reducido
node scripts/pages.mjs 390 844                           # capturas de inicio, lectura, quiz y resumen
node scripts/playtest.mjs                                # reproduce cada tema y verifica que no haya errores
node scripts/synctest.mjs                                # reel completo: cada línea del guion aparece en los subtítulos
node scripts/review.mjs 1280                             # hojas de contacto de infografías y mini animaciones del quiz
```
