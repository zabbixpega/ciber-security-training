# Traspaso de trabajo: estado del proyecto y próximos pasos

Documento para retomar el proyecto en otro equipo (PC con RTX 3090) o en otra sesión de Claude Code.
Agente de instalación (Antigravity): *"Lee docs/HANDOFF.md y ejecuta la sección 3b."* · Claude Code después: *"Lee docs/HANDOFF.md y docs/SETUP-REPORT.md y continúa."*

## 1. Estado actual (v0.1, etiqueta `v0.1` en GitHub)

- App Vite 8 + JS vanilla + GSAP 3.15 (MorphSVG, DrawSVG). Sin backend ni login.
- 3 temas (phishing, malware, ransomware), cada uno con:
  - **Lectura** (`src/content/{tema}/lectura.md`) con 3 infografías animadas (`::: grafico {id}`, catálogo en `src/graphics.js`).
  - **Reel de 30 s** en 4 actos (`src/anim/scenes/{tema}.js`), anclado a las líneas de locución (`locucion.json`).
  - **Cuestionario** de 6 preguntas con mini animación por pregunta (`src/quizArt.js`).
- Subtítulos karaoke sincronizados con la voz; la animación espera a la voz (`src/player/Player.js`, `voice.js`).
- Audio: música y efectos **procedurales provisionales** (`src/player/audio.js`); voz provisional del navegador.
- Voces finales: `public/assets/audio/voz/{tema}/{ID}.mp3` (la animación se reajusta sola).

## 2. Lo que pidió el usuario y está en curso

> "Rehacerlo menos IA slop y mejorar aún más las animaciones, usando IA para lograrlo."

1. **Definir un estilo artístico nuevo.** El arte actual (blob con emojis, degradados y brillos) se percibe genérico.
   - Probado y **descartado por el usuario**: Recraft (estilo geométrico editorial). Muestras en `art/recraft/` (no versionadas).
   - Nano Banana (Gemini) sin API; el usuario tiene Gemini Ultra como miembro familiar, solo en la app.
   - **Decisión actual: generar en local con la RTX 3090.**
   - Exploración de estilo: `art/nb/PROMPTS-ESTILO.md` trae la **misma escena en 6 estilos** (recorte de papel, risografía, motion editorial con textura, cartoon de línea gruesa, plastilina, marcador). Sirven igual para el generador local.
2. Con el estilo elegido: hoja de personaje de Alex (frente, perfil, piezas separadas, expresiones), estafador, malware, fondos por tema.
3. Recortar el arte en piezas (cabeza, torso, brazos, piernas) con puntos de giro y re-montar el rig (`src/anim/rig.js`) y las escenas sobre ese arte. Sustituir emojis de la UI por íconos propios.
4. Subir la calidad de animación: anticipación, follow-through, arcos, overlap, poses claras, actuación ligada a la voz.

## 3. Generación local en la RTX 3090 (propuesta)

- **ComfyUI** (versión portable de Windows para NVIDIA) como motor; se puede llamar por su API HTTP local (`http://127.0.0.1:8188`) desde un script Node como `scripts/recraft.mjs`.
- Modelos candidatos que caben en 24 GB y permiten **uso comercial** (verificar la licencia vigente antes de usar):
  - **Qwen-Image** (Apache 2.0) y **Qwen-Image-Edit** para consistencia de personaje y ediciones.
  - **FLUX.1 [schnell]** (Apache 2.0). Ojo: FLUX.1 [dev] tiene licencia no comercial para el modelo.
  - **SDXL** (CreativeML OpenRAIL++) con LoRA de estilo.
  - Revisar si hay modelos más nuevos con licencia abierta en el momento de instalar.
- Consistencia: entrenar un **LoRA del personaje** (10–20 imágenes aprobadas) en la propia 3090.
- Recorte: quitar fondo con **BiRefNet/rembg** (nodos de ComfyUI) y separar piezas; vectorizar opcionalmente (Recraft vectorize cuesta 0,01 USD y quedan ~600 unidades en la cuenta del usuario).
- Las imágenes generadas van en `art/` (decidir con el usuario qué se versiona).

## 3b. Tarea para el agente de instalación (Antigravity u otro)

El usuario delega la instalación y automatización a otro agente. Al terminar, el usuario sigue con Claude Code.
**Alcance: solo infraestructura de generación de imágenes. No modificar `src/`, el contenido, los guiones ni el estilo de la app.**

1. **Comprobar el equipo:** GPU (`nvidia-smi`), versión de driver/CUDA, espacio libre en disco (los modelos ocupan 20–60 GB), Git, Node ≥ 20 y Python si hace falta.
2. **Instalar ComfyUI** (portable para Windows NVIDIA) **fuera del repositorio**, por ejemplo en `C:\ComfyUI`. Instalar ComfyUI-Manager.
3. **Descargar modelos con licencia que permita uso comercial**, comprobando la licencia vigente en su página oficial:
   - Uno principal de texto a imagen (p. ej. Qwen-Image en fp8 para 24 GB, o el más reciente con licencia abierta).
   - Uno de edición con imágenes de referencia para consistencia de personaje (p. ej. Qwen-Image-Edit).
   - Nodo de quitar fondo (BiRefNet o rembg).
   Anotar en el informe nombre exacto, versión, licencia y URL de cada modelo.
4. **Automatizar** con un script Node `scripts/comfy.mjs` que use la API HTTP de ComfyUI (`http://127.0.0.1:8188`, endpoints `/prompt`, `/history/{id}`, `/view`):
   - `node scripts/comfy.mjs <nombre> "<prompt>" [--ar 16:9] [--n 2] [--seed N] [--ref img.png]` → guarda PNG en `art/local/` y añade una línea a `art/local/log.jsonl` (prompt, modelo, seed, tamaño, tiempo).
   - `--nobg` para quitar el fondo (PNG con transparencia).
   - `node scripts/comfy.mjs --batch art/nb/PROMPTS-ESTILO.md` genera los 6 estilos (A–F) en `art/local/estilos/estilo-{A..F}.png`.
   - Guardar los workflows de ComfyUI en formato API en `scripts/comfy-workflows/*.json`.
   - Si ComfyUI no está levantado, el script debe decirlo con un mensaje claro.
5. **Probar de punta a punta:** generar los 6 estilos de `art/nb/PROMPTS-ESTILO.md` y una prueba con `--nobg`.
6. **No hacer commit sin preguntar al usuario.** Las imágenes de `art/local/` no se versionan (añadir `art/local/*.png` a `.gitignore`); los scripts y workflows sí.
7. **Escribir `docs/SETUP-REPORT.md`** con:
   - Hardware detectado y tiempo medio por imagen.
   - Ruta de instalación, cómo arrancar ComfyUI y cómo usar `scripts/comfy.mjs`.
   - Modelos instalados (nombre, versión, licencia, URL).
   - Resultado de la prueba (rutas de las 6 imágenes) y problemas pendientes.
8. **Avisar al usuario:** *"Instalación lista. Puedes seguir con Claude: pídele que lea docs/SETUP-REPORT.md y te muestre los 6 estilos para elegir."*

**Definición de terminado:** ComfyUI arranca, `node scripts/comfy.mjs prueba "a red apple on a table"` genera una imagen en `art/local/`, existen las 6 imágenes de estilo y `docs/SETUP-REPORT.md` está escrito.

## 4. Reglas que no se negocian

- Sin marcas reales: la empresa es **NubeCorp**; dominios falsos con **`.example`**.
- Sin estadísticas inventadas.
- El humor nunca apunta a la víctima; el trombón triste solo suena en el botón PAGAR.
- Máximo 3 destellos por segundo; respetar movimiento reducido.
- Sin audio de tendencias con derechos.
- **Preguntar antes de cada commit.** No exponer datos personales del usuario.
- Claves en `.env` / `.env.local` (ignorados por git): `RECRAFT_API_TOKEN`, `GEMINI_API_KEY`.

## 5. Trampas técnicas conocidas

- Tweens de `x`/`y` sobre un SVG que ya tiene `transform="translate(...)"` son **absolutos**, y con escala GSAP calcula el origen desde la caja: usa **grupos envoltorio** sin transform y mueve el envoltorio.
- Cámara: se anima `attr: { transform: 'matrix(...)' }` (svgOrigin no es fiable).
- `seek` usa `tl.time(t, true)`: no dispara callbacks.
- Emojis como 🪙 no se ven en todos los sistemas: dibujar las formas.
- En bash, `node -e '...'` rompe comillas y barras invertidas: usar heredoc `node - <<'EOF'` o la herramienta de edición.

## 6. Comandos

```bash
npm install
npm run dev                      # http://localhost:5173
npm run check                    # valida contenido contra el PRD
npm run build                    # docs + build de producción
node scripts/review.mjs 1280     # hojas de contacto: infografías y quiz
node scripts/synctest.mjs        # sincronía voz/subtítulos (reel completo)
node scripts/shots.mjs phishing 4,12,20,28 390 844   # capturas de la animación
```

Los scripts de captura usan Chrome en `C:/Program Files/Google/Chrome/Application/chrome.exe`; ajusta la ruta si en el PC es otra.
