# PRD: app de capacitación en ciberseguridad con animación 2D flat de nivel viral

## 0. Rol y forma de trabajo

Actúa como **diseñador instruccional**, **desarrollador front-end**, **director de animación 2D flat**, **sound designer** y **guionista de locución**. Construye una **app web estática** (sin backend ni login) para capacitación básica en ciberseguridad. Sus animaciones deben tener la calidad, el ritmo y el "juice" de los reels educativos más compartidos.

**Principio rector de dirección:** nunca describas *qué siente* un personaje ni *qué tan bonito* es un efecto. Describe **cómo se ve y cómo suena**, con parámetros físicos, tiempos en frames o segundos, curvas de animación y disparadores de sonido. Todo lo que no se pueda convertir en código no está bien especificado.

**Orden de trabajo obligatorio:**
1. Escribe todo el contenido (lecturas, guiones con dirección de actuación, VFX y sonido, **guiones de locución** y cuestionarios) en archivos de datos.
2. Reúne y documenta los recursos de audio con sus licencias (sección 6).
3. Revisa todo contra la lista de autorrevisión de la sección 11.
4. Implementa la app leyendo esos datos. No escribas texto de contenido directamente dentro de los componentes.

---

## 1. Público y objetivo

**Público:** público general y personal administrativo sin conocimientos técnicos. Pueden ser adultos de cualquier edad, con dispositivos y conexiones variadas, y acostumbrados al lenguaje de los reels y los memes.

**Objetivo general:** al terminar cada tema, la persona puede:
1. **Explicar** con sus palabras qué es la amenaza.
2. **Reconocer** al menos 3 señales de alerta.
3. **Aplicar** al menos 3 acciones preventivas.
4. **Saber qué hacer** si sospecha un incidente: a quién reportar y qué no hacer.

**Tono:** claro, cercano, práctico, con humor y sin alarmismo. Habla de "tú". El humor apunta al **engaño y al atacante, nunca a la víctima**. La persona engañada se muestra con empatía y termina actuando bien.

---

## 2. Alcance

**Incluido:**
- 3 temas (Malware, Ransomware y Phishing). Cada tema tiene lectura con infografías animadas, animación de 30 s en 4 actos con subtítulos sincronizados con la voz, música y efectos de sonido, y un cuestionario con una mini animación por pregunta.
- Pantalla de inicio, pantalla de progreso y resumen final.
- Banda sonora y efectos de sonido reales de buena calidad, con licencia verificada.
- **Guiones de locución (voz en off)** completos y la app preparada para integrar las voces. La **grabación final** de las voces se hace al terminar el proyecto (fase 6, sección 13). Mientras tanto se usa una voz provisional.

**Fuera de alcance:** login, backend, analítica de terceros, certificados con datos personales, grabación de las voces finales durante el desarrollo, video en formato MP4/WebM, otros idiomas, y **cualquier audio sin licencia que permita su uso** (por ejemplo, fragmentos de canciones comerciales o de programas de TV, aunque sean tendencia en redes).

---

## 3. Contenido mínimo por tema

| Tema | Debe cubrir |
|---|---|
| **Malware** | Qué es (término general que incluye virus, troyanos, spyware, etc.), vías de entrada (adjuntos, descargas no oficiales, USB, enlaces, software sin actualizar), señales de alerta, prevención (actualizaciones, antivirus, fuentes oficiales) y qué hacer (desconectar de la red, no seguir usando el equipo para tareas sensibles, avisar a TI/soporte). |
| **Ransomware** | Qué es (un tipo de malware), cómo cifra los archivos y los vuelve inaccesibles, la nota de rescate y la extorsión (incluida la amenaza de publicar datos), por qué se desaconseja pagar (no garantiza recuperar nada, financia el delito y puede convertirte en objetivo otra vez), respaldos (regla 3-2-1 explicada en lenguaje simple, con copia desconectada) y reporte inmediato. |
| **Phishing** | Qué es (engaño para robar datos o hacer que actúes), canales (correo, SMS/*smishing*, llamadas/*vishing*, mensajería), señales típicas (urgencia, miedo, premio, remitente o dominio parecido, enlace que no coincide, petición de contraseñas o pagos), cómo verificar (pasar el cursor o mantener presionado el enlace, contactar por un canal oficial conocido, no responder al mismo mensaje), qué hacer si ya hiciste clic (cambiar contraseñas, avisar) y cómo reportar. |

**Reglas de rigor:**
- No incluyas estadísticas, cifras, nombres de casos reales ni marcas comerciales.
- Toda recomendación debe coincidir con la guía pública de organismos reconocidos, como INCIBE, CISA, NCSC o el CERT nacional. Si una práctica es discutida, usa la formulación más conservadora.
- El canal de reporte se escribe como un **marcador configurable**, por ejemplo `{{CANAL_REPORTE}}` = "tu área de TI / soporte". Se define en un solo archivo de configuración.
- Explica cada término técnico la primera vez que aparezca, o no lo uses.
- Ningún efecto o gag puede contradecir el mensaje técnico. Si un gag simplifica algo, la simplificación debe seguir siendo correcta.

---

## 4. Lectura y cuestionario por tema

### 4.1 Lectura breve
- Entre **250 y 350 palabras**, con nivel de lectura de secundaria.
- Estructura fija con subtítulos: *¿Qué es?* · *¿Cómo llega?* · *Señales de alerta* · *Cómo prevenirlo* · *Si te pasa*.
- Al menos **1 ejemplo cotidiano** de oficina o de casa.
- Cierra con un recuadro **"3 cosas para recordar"**.
- Incluye **3 infografías animadas** por tema, insertadas con una línea `::: grafico {id}` (catálogo en `src/graphics.js`). Son HTML con texto real (legible en móvil y por lectores de pantalla), se animan una vez al entrar en pantalla, tienen botón para repetir y, con movimiento reducido, se muestran directamente en su estado final. No cuentan para el número de palabras.
- **Complementa la animación, no la repite.** Ninguna frase de más de 8 palabras puede aparecer igual en el guion. La lectura explica y la animación muestra un caso.

### 4.2 Cuestionario
- **6 preguntas** de opción múltiple con **4 opciones** y **1 sola correcta**.
- **Cada pregunta tiene una mini animación propia** (`src/quizArt.js`) con Alex y un objeto del tema de la pregunta: una introducción al mostrarla y una reacción distinta si la respuesta es correcta (el riesgo se neutraliza) o incorrecta (se ve la consecuencia, sin culpar a la persona). Es decorativa (`aria-hidden`): el feedback escrito sigue siendo la fuente de la información.
- Distribución por objetivo: 1 de concepto, 2 de señales, 2 de prevención o verificación y 1 de "qué hacer". Al menos 3 deben ser **escenarios prácticos** ("Recibes un correo que…").
- **Prohibido:**
  - "todas/ninguna de las anteriores"
  - dobles negaciones
  - "siempre/nunca" usados como trampa
  - preguntas sobre detalles memorizables (nombres, números)
  - opciones de longitud muy desigual, que delatan la correcta
- Los distractores deben ser plausibles, pero **cada uno ha de ser claramente incorrecto según la lectura o la animación**.
- **Retroalimentación:** al elegir, mostrar si es correcta, un texto específico **por cada opción** (por qué es o no es correcta) y la explicación de la correcta.
- **Juice en el quiz:** acierto con *pop* de escala (0 → 110 % → 100 %, `ease-out-back`, 200 ms), *confetti* breve y SFX de acierto. Error con *shake* horizontal de 4 px durante 200 ms y SFX suave. Nunca usar sonidos de burla al fallar.
- **Mecánica:** una pregunta por pantalla, orden de opciones aleatorio en cada intento, puntaje final (X/6) con revisión de errores y botón **Reintentar**.
- **Aprobado:** 5/6 o más. Es solo informativo y no bloquea el avance.

---

## 5. Animación 2D flat de nivel viral

### 5.1 Especificación general
- Duración total de **30 s por tema** (formato reel), en **4 actos de unos 7,5 s** (entre 6 y 9,5 s cada uno). Música a 120 BPM: 30 s = 60 beats = 15 compases; cada acto ocupa unos 15 beats.
- La animación es un **refuerzo de impacto**: cubre lo esencial (qué es, cómo llega, la señal clave y qué hacer). La lectura y el cuestionario completan el resto del contenido mínimo de la sección 3.
- **Frecuencia base: 60 fps.** Todos los tiempos de VFX se expresan en frames a 60 fps (1 frame ≈ 16,7 ms). El motor usa `requestAnimationFrame` y una línea de tiempo única.
- **Composición adaptable:** lienzo de 1600×900 (16:9) en escritorio y tablet horizontal. En **móvil vertical** se usa un recorte central 6:5 (zona segura x 280–1360) y los subtítulos pasan **debajo** del lienzo, para no tapar la acción.
- **La voz en off es la narración principal** (sección 5.9). Los subtítulos reproducen exactamente lo que dice la voz (mismo texto, misma fuente), están activados por defecto y, al desactivarlos, aparece la transcripción completa debajo del canvas.
- **Sincronía voz–subtítulo:** el subtítulo resalta palabra por palabra (karaoke) según el avance real de la voz: eventos de palabra de la voz del navegador o, con grabación final, el reloj de la línea de tiempo. Si la voz va más lenta que la animación, la animación **espera** al final de la línea a que termine de hablar (con un límite de seguridad adaptable) y la música sigue en tiempo real. Las frases largas se parten en bloques de 84 caracteres o menos, cortando en signos de puntuación.
- **La voz marca el ritmo:** cada escena se ancla a una línea de locución, no a segundos fijos. Al cambiar la grabación provisional por la final, la animación se reajusta sola a los nuevos tiempos.

### 5.2 Estructura narrativa y retención
Cada animación usa **un mismo personaje y una misma situación** en sus 4 actos, con conexión causal entre ellos:

| Acto (tiempo) | Función narrativa | Regla de retención |
|---|---|---|
| 1. **Gancho** (0–7,5 s) | Situación cotidiana y presentación de la amenaza | **Gancho en los primeros 2 s**: una imagen o pregunta que interrumpa el patrón (por ejemplo, una notificación que "salta" del teléfono con *impact frame* y texto cinético). Se abre una incógnita que se resuelve en el acto 3. |
| 2. **Ataque** (7,5–15 s) | Qué es y cómo ocurre | Un cambio visual (corte, zoom, cambio de plano o morph) cada 1–2 s. Tensión creciente en el audio. |
| 3. **Señales y decisión** (15–22,5 s) | Qué se debió notar y la decisión correcta | Momento "revelación": las señales se destacan una a una sincronizadas con el ritmo. Pico emocional del video. |
| 4. **Acción y cierre** (22,5–30 s) | Qué hacer y mensaje clave positivo | Liberación de tensión, *payoff* satisfactorio y cierre con el lema en tipografía cinética. 0,3 s de silencio antes del lema. |

**Reglas de ritmo:**
- Los cortes y los efectos principales caen **en el beat** de la música (por ejemplo, a 120 BPM la rejilla es de 0,5 s y se corta en múltiplos de esa rejilla).
- Ningún plano estático dura más de 2 s sin movimiento secundario: respiración, parpadeo, partículas o elementos de UI.
- Máximo **1 gag de humor o meme por acto**, para no diluir el mensaje.

### 5.3 Personajes: rig y actuación

**Rig del personaje (SVG por capas, controlado por parámetros):**
- Cuerpo en forma de frijol, con *squash & stretch* (escala Y entre 0,9 y 1,1 compensada en X).
- Ojos: elipses con párpado superior e inferior independientes (0–100 % cerrados) y pupila escalable (0,6–1,4).
- Cejas: trazos con rotación (±25°) y desplazamiento vertical (±6 px).
- Boca: un `path` que interpola entre formas predefinidas (neutral, sonrisa, sonrisa asimétrica, "O", tensa, mueca).
- Cabeza con rotación (±12°) e inclinación. Brazos y manos con 2 articulaciones.
- Capas extra: gota de sudor, rubor, líneas de tensión y "bulto" de trago en el cuello.
- **Respiración idle** permanente: escala del torso de 1,00 a 1,02 en ciclos de 3 s.
- **Parpadeo automático** cada 2–5 s, en un tiempo aleatorio dentro de ese rango.

**Fórmula de actuación:** cada momento emocional se escribe como una **secuencia física con tiempos y partes del cuerpo**, nunca como una etiqueta.

- ❌ Débil: "El personaje se ve ansioso al abrir el correo".
- ✅ Correcto: "Secuencia de 1,5 s. Mira el remitente (0–0,3 s). Párpados al 30 % y cabeza inclinada 5° (0,3–0,6 s). Traga: el bulto del cuello baja 8 px y los hombros suben 4 px (0,6–1,0 s). Parpadeo lento de 6 frames y el dedo se congela sobre el trackpad (1,0–1,5 s)."

**Banco de parámetros (traducido al rig flat):**

| Emoción | Cara | Cuerpo |
|---|---|---|
| **Duda / sospecha** | Un párpado al 40 % y el otro al 10 %; una ceja sube 4 px; la boca se tuerce a un lado | Cabeza 3° hacia atrás; un dedo tamborilea (3 golpes de 6 frames) y se detiene a medio movimiento |
| **Miedo / pánico** | Pupilas a 0,6; 2–3 parpadeos rápidos de 4 frames; boca entreabierta | Retroceso de 20 px en 8 frames (`ease-out`); hombros encogidos; trago visible; gota de sudor |
| **Concentración / tensión** | Párpados al 35 %, mirada fija; boca en forma "tensa"; líneas de tensión en la sien | Torso inclinado hacia la pantalla (rotación de 6°); la mano sujeta el ratón |
| **Alivio** | Ojos cerrados 10 frames; sonrisa asimétrica que aparece y desaparece en 12 frames | El torso baja 6 px con una exhalación visible (partícula de aire); los hombros caen de golpe |
| **Sorpresa / shock** | Cejas +8 px; pupilas a 1,3; boca en "O" | Salto de 12 px con *squash* al aterrizar; el objeto en la mano queda suspendido 2 frames (*hang time*) |
| **Determinación** | Cejas inclinadas hacia el centro; párpados al 20 %; boca recta | Postura erguida (*stretch* a 1,05), asentimiento de 2 frames, acción decidida con anticipación de 4 frames |

**Principios de animación obligatorios:** anticipación antes de cada acción grande, *overshoot* y asentamiento, *follow-through* en elementos sueltos (pelo, corbata, papeles), arcos en los movimientos y *easing* en todo (nada lineal salvo efectos mecánicos intencionales).

### 5.4 Efectos visuales (VFX con "juice")
En el estilo flat, los VFX son **gráficos, rítmicos y exagerados**. Cada efecto es un *beat* con **ataque rápido (pop)** y **salida controlada (fade)**, y se especifica en frames con su curva de animación.

- ❌ Débil: "Añade un efecto de escudo cuando se bloquea el malware".
- ✅ Correcto: "En el frame del impacto, círculo sólido de color acento (radio 50 px) que crece a 120 px y baja a opacidad 0 en 4 frames (`ease-out-expo`). A la vez, una onda de choque (contorno de 4 px) se expande y desaparece en 6 frames. *Screen shake* de 3 px durante 4 frames con caída rápida."

**Catálogo de VFX:**

| Necesidad | VFX | Especificación |
|---|---|---|
| Impacto / bloqueo | **Impact frame** | 1–2 frames de color sólido (acento, nunca blanco a pantalla completa) sobre el sujeto |
| Énfasis / revelación | **Trim-path burst** | Trazo que se dibuja alrededor de un objeto o texto en 10–14 frames, como un subrayado |
| Aparición de UI o datos | **Stroke draw-on** | Contornos que se dibujan de 0 a 100 % en 18 frames |
| Transición / cambio | **Shape morph** | Interpolación de `path` entre formas (por ejemplo, sobre → anzuelo, candado abierto → cerrado) en 15–24 frames |
| Movimiento enérgico | **Smear frame** | 1–2 frames de estiramiento en la dirección del movimiento |
| Cámara | **Screen shake** | Desplazamiento X/Y de 2–5 px con caída en 3–5 frames |
| Énfasis de texto | **Kinetic typography** | Palabra clave ("FALSO", "URGENTE") que escala de 0 a 110 % y vuelve a 100 % (`ease-out-back`, 12 frames) |
| Error del sistema | **Glitch** | Desplazamiento RGB de 3–6 px y cortes horizontales durante 12–18 frames |
| Celebración | **Confetti / sparkles** | 20–40 partículas con gravedad, vida de 40–60 frames |
| Cambio de escena | **Wipe / iris / match cut** | Transición en 12–20 frames, coincidiendo con un beat |

**Límites de seguridad:**
- Nunca más de **3 destellos por segundo**. Los *impact frames* no cubren más del 25 % de la pantalla.
- Con `prefers-reduced-motion` o el interruptor manual activo: se desactivan *screen shake*, *smear*, *glitch* e *impact frames*. Se sustituyen por fundidos y resaltados estáticos, conservando subtítulos, sonido y avance.

### 5.5 Diseño de sonido
El audio es la mitad de la experiencia: hace que la animación flat se sienta física. Cada sonido se especifica con su **tipo**, su **disparador exacto** (frame o cue) y su **función narrativa**.

- ❌ Débil: "Pon música de tensión y un sonido de clic".
- ✅ Correcto: "(1) Ambiente: zumbido de oficina grave, constante, a −28 dB. (2) Al aparecer el correo: *pop* digital seco y agudo, seguido de 0,5 s de silencio en la música. (3) Al dudar: el ambiente baja 6 dB y entra un latido a 60 BPM que acelera hasta 90. (4) Al revelarse el dominio falso: *reverse whoosh* que termina en un *glitch* metálico de 0,3 s, sincronizado con el *impact frame*. (5) Silencio total de 1 s antes del mensaje final."

**Capas de audio:**

| Capa | Función | Ejemplos |
|---|---|---|
| **Voz (locución)** | Narración principal; siempre tiene prioridad en la mezcla | Ver 5.9 |
| **Ambiente** | Establece el espacio y la tensión | Zumbido de oficina, teclados lejanos, ventilador de servidor, silencio tenso |
| **SFX de interfaz** | Acciones en pantalla, nítidos y cortos | Pop de notificación, clic seco, whoosh de transición, beep de error |
| **SFX de énfasis** | Subrayan impactos y revelaciones | Impacto grave (*boom*), *reverse whoosh*, chispa eléctrica, cristal roto, candado que cierra |
| **Foley / textura** | Hacen tangible lo intangible | Papel arrugándose (datos), cadenas (archivos secuestrados), cerrojo (cifrado), caja registradora (extorsión) |
| **Sonidos de estilo meme** | Remate cómico y reconocimiento inmediato | Ver 5.6 |
| **Música** | Partitura emocional, con *drops* y *breakdowns* | Pista electrónica o *lo-fi* de 100–128 BPM con drop claro; tensión en el acto 3 y drop positivo y enérgico en el acto 4 |

### 5.6 Música y sonidos virales: calidad y licencias
- Usa **grabaciones reales de calidad profesional**, no sonidos sintetizados simples. Formato de entrega: OGG Opus o MP3 a 128–160 kbps, 44,1/48 kHz, sin clipping, con colas recortadas y fundidos de entrada y salida de 5–10 ms.
- **Sonidos de estilo meme y tendencia:** incluye los **tipos** de sonido que hoy se reconocen en reels (por ejemplo, *bass boom* dramático, *record scratch* con congelado de imagen, trombón triste de "fail", *sting* de suspenso, "ka-ching" de caja registradora, *bonk* cómico, *whoosh* de transición rápida, risa enlatada corta). Deben provenir de bibliotecas con licencia que permita el uso, no de audios extraídos de videos virales.
- **Fuentes permitidas** (hay que verificar la licencia de cada archivo): Pixabay Audio, Freesound (solo CC0 o CC-BY con atribución), YouTube Audio Library, Mixkit, Zapsplat (con atribución) o librerías de pago con licencia comercial.
- **Prohibido:** fragmentos de canciones comerciales, audios de películas, series o programas de TV, voces de personas reales y "sonidos de tendencia" de TikTok o Instagram cuyo origen sea material con derechos, aunque circulen libremente en redes.
- Las **tendencias cambian rápido**: los sonidos se organizan por **función** ("remate cómico", "revelación", "fail") en un manifiesto. Así se pueden sustituir por los de moda en cada momento sin tocar el código.
- **Registro obligatorio** en `assets/audio/CREDITOS.md`: archivo, descripción, fuente, URL, autor, licencia y atribución requerida.
- **Si no es posible descargar los archivos durante el desarrollo:** deja el manifiesto completo con descripciones buscables de cada sonido y usa archivos provisionales generados con Web Audio API, marcados como `placeholder: true`, para sustituirlos antes de publicar.

**Mezcla:**
- Volumen integrado objetivo de unos −16 LUFS, con picos por debajo de −1 dBTP.
- La música se atenúa automáticamente (*ducking*) entre −10 y −14 dB mientras habla la voz, y entre −6 y −9 dB cuando suena un SFX de énfasis.
- Los SFX de énfasis no coinciden con palabras clave de la locución: van en las pausas o justo antes de la frase.
- Voz con volumen integrado de unos −16 LUFS; la música queda entre 12 y 18 dB por debajo de la voz.
- Desfase máximo entre sonido y evento visual: **±1 frame (≤ 17 ms)**.

### 5.7 Bloque de dirección por escena
Cada escena del guion incluye un bloque de dirección con estas 4 etiquetas. Ejemplo ilustrativo para el acto 3 del tema Phishing (la versión final, más corta, está en `GUIONES.md`), con marca y dominio ficticios:

```
<scene id="phishing-p3-s2" anchor="vo-phishing-p3-04">
<voice id="vo-phishing-p3-04">
  (curiosa, bajando el ritmo) Un bono… qué bien. (pausa 0.4) Pero… ¿"nubec-cero-rp"?
  (decidida, ritmo normal) Mejor confirmo con TI por el canal oficial.
</voice>
<acting>
  Alex (frijol azul, ojos de punto) lee un correo de "Bonos NubeCorp".
  0–0.3 s: 2 parpadeos rápidos de 4 frames; cabeza inclinada 5°; un párpado al 40 % (duda).
  0.3–1.0 s: torso inclinado 6° hacia la pantalla; el índice se congela sobre el trackpad.
  1.0–1.4 s: ve el dominio "nubec0rp-bonos.com"; pupilas a 0,6; boca "tensa".
  1.4–2.2 s: anticipación de 4 frames y la mano libre se mueve hacia el teléfono (acción defensiva).
</acting>
<vfx>
  1.0 s: zoom de cámara de 1,0 a 1,6 sobre el dominio en 18 frames (ease-in-out-cubic).
  1.2 s: "0" del dominio resaltado con trim-path burst rojo (12 frames) + texto cinético "¿NUBEC0RP?".
  1.2 s: glitch de 12 frames + impact frame de acento de 2 frames (25 % de la pantalla).
  2.2 s: match cut al teléfono; stroke draw-on del contacto oficial de TI.
</vfx>
<sound>
  Ambiente de oficina a −28 dB durante toda la escena.
  0.0 s: el latido (60 BPM) sigue desde la escena anterior.
  1.0 s: la música baja a −12 dB; reverse whoosh de 0,2 s (en la pausa de la voz).
  1.2 s: bass boom de estilo meme + glitch metálico de 0,3 s, sincronizados con el impact frame.
  1.5 s: silencio de 0,5 s (solo ambiente y voz).
  2.2 s: pop de UI al aparecer el contacto; la música vuelve con el drop.
</sound>
<subtitles>
  Se generan desde el texto de <voice>, divididos en cues según la sección 5.8.
</subtitles>
</scene>
```

Los tiempos dentro de la escena son **relativos al inicio de su línea de voz**. Las variaciones de la marca ficticia están permitidas en los dominios falsos, pero la locución deletrea la señal ("nubec-cero-rp") para que se entienda de oído.

### 5.8 Formato de entrega del guion
Por cada acto:

| Campo | Contenido |
|---|---|
| Acto | 1–4, título y tiempo objetivo |
| Duración | estimada en segundos (la final la da la voz grabada) |
| Función narrativa y gancho | según 5.2 |
| Escenas | lista de bloques `<scene>` con `<voice>`, `<acting>`, `<vfx>`, `<sound>` y `<subtitles>` |
| Transición | efecto de salida hacia el siguiente acto, en su beat |
| Mensaje clave | 1 frase con lo que debe quedar claro |

**Reglas de subtítulos:**
- Máximo 2 líneas de unos 42 caracteres cada una, entre 1,5 y 6 s por cue, sin solapes, y un ritmo de unos 15 caracteres por segundo o menos.
- Opción de **subtítulos descriptivos** que indiquen los sonidos clave entre corchetes, por ejemplo `[latido acelerado]` o `[sonido de error]`.

### 5.9 Guion de locución (voz en off)
El guion de locución es un documento independiente (`LOCUCION.md`) pensado para quien grabe las voces, sea una persona o una herramienta de voz sintética de alta calidad.

**Personajes de voz:**
- **Narrador/a:** cercano/a, con energía de creador de contenido educativo, nunca de comercial ni de noticiero. Español neutro latinoamericano.
- **Personaje protagonista (Alex):** frases cortas e internas ("¿y este correo?"), con naturalidad.
- **Atacante (opcional):** solo como texto en pantalla o voz procesada breve. No debe resultar aterrador ni caricaturizar acentos o grupos.

**Reglas de escritura:**
- Ritmo de reel: unas **180 palabras por minuto** (3 palabras por segundo): de **75 a 90 palabras por tema** para 30 s, pausas incluidas.
- Frases de 12 palabras o menos. Una idea por frase. Lenguaje hablado, con contracciones naturales y preguntas al oyente.
- Escribe para el oído: deletrea los dominios falsos, evita siglas sin explicar y pronuncia los términos en inglés con su forma habitual ("phishing" se lee *fishing*).
- La primera frase de cada video es el **gancho** (sección 5.2) y debe funcionar en 2 s.
- La locución no repite la lectura (regla de 8 palabras de la sección 4.1).

**Formato de cada línea:**

| Campo | Contenido |
|---|---|
| ID | `vo-{tema}-a{acto}-{nn}`, por ejemplo `vo-phishing-a3-01` |
| Personaje | Narrador/a, Alex u otro |
| Texto | exactamente lo que se dice; también es el texto del subtítulo |
| Dirección | emoción en términos de interpretación (ritmo, volumen, sonrisa en la voz, pausa) |
| Énfasis | palabras en **negrita** que se acentúan |
| Pausas | marcadas como `(pausa 0.4)` en segundos |
| Pronunciación | notas fonéticas cuando haga falta |
| Duración estimada | palabras ÷ 3 + pausas |

**Voz provisional y voz final:**
- Durante el desarrollo, la app usa una **voz provisional** con la Web Speech API del navegador. Si el navegador no la ofrece, avanza con la duración estimada de cada línea.
- Archivos finales: `assets/audio/voz/{tema}/{id}.mp3`, uno por línea, en mono, 64–96 kbps, sin silencios largos al inicio o al final.
- Cuando exista el archivo de una línea, la app lo usa y toma su duración real. Las escenas ancladas se reajustan solas.
- Para tiempos exactos de subtítulos dentro de una línea larga, se admite un archivo `timings.json` por tema (por ejemplo, etiquetas exportadas de Audacity o alineación automática).

---

## 6. Requisitos de UX y técnicos

**Stack:** HTML, CSS y JavaScript compilados a archivos estáticos con **Vite**. Detalle de herramientas en la sección 12.
- Animación con **SVG y GSAP** (timelines, MorphSVG, DrawSVG). **Lottie** solo si se justifica.
- Audio con un motor propio sobre **Web Audio API** (`src/player/audio.js`): buses de voz, música y efectos, *ducking*, compresor y carga de archivos reales desde el manifiesto.
- Sin video.

**Arquitectura de contenido:**
```
/content/config.json             → nombre de la org, {{CANAL_REPORTE}}
/content/{tema}/lectura.md
/content/{tema}/guion.json       → (no se usa; la dirección vive en locucion.json)
/content/{tema}/quiz.json        → preguntas, opciones, feedback, correcta
/assets/audio/manifest.json      → id, función, archivo, volumen, licencia, placeholder
/assets/audio/CREDITOS.md        → fuente, autor, licencia y atribución de cada audio
/content/{tema}/locucion.json    → líneas de voz (ID, personaje, texto, dirección, pausas)
/assets/audio/voz/{tema}/        → grabaciones finales por línea (vacío hasta la fase 6)
/assets/svg/                     → rigs de personajes y escenarios
```

**Reproductor:**
- Play/pausa, reinicio, salto a cada uno de los 4 actos (capítulos), barra de progreso y botón de subtítulos.
- **Controles de audio:** silencio, volumen general e interruptores separados de voz, música y efectos.
- La línea de tiempo es la **única fuente de verdad**: animación, subtítulos y audio se sincronizan desde el mismo reloj, que en el caso del audio es el `AudioContext`.
- **Política de autoplay:** nada suena hasta la primera interacción del usuario (botón Play). El estado de audio se recuerda entre sesiones.
- Escalado responsive con `viewBox`: 16:9 o recorte 6:5 en móvil vertical (sección 5.1).

**Navegación:**
- Inicio → Tema → (Lectura → Animación → Quiz), con indicador de progreso por tema y global.
- Se puede saltar entre pasos. Se recomienda un orden, pero no se impone.

**Progreso:**
- Se guarda en `localStorage` con una clave versionada (`ciberapp:v1`): pasos completados, mejor puntaje por tema y preferencias de audio y movimiento.
- **Sin datos personales.** Botón "Borrar mi progreso".

**Accesibilidad (WCAG 2.2 AA):**
- Contraste mínimo de 4.5:1 (subtítulos sobre fondo semiopaco).
- Navegación completa con teclado y foco visible. Atajos del reproductor: Espacio = play/pausa, C = subtítulos, M = silenciar, ←/→ = acto anterior/siguiente.
- Roles ARIA en el reproductor y en el quiz. El feedback del quiz se anuncia con `aria-live`.
- **El contenido no depende del audio:** todo lo esencial está en subtítulos e imagen.
- **`prefers-reduced-motion`:** aplica los límites de la sección 5.4. Incluye también un interruptor manual.
- Sin destellos de más de 3 por segundo. Objetivos táctiles de 44 px o más. El texto escala al 200 % sin romperse.

**Rendimiento:**
- Carga inicial (sin audio ni animaciones de temas) de menos de 500 KB comprimida.
- El audio y los SVG de cada tema se cargan **bajo demanda**, al entrar al tema, con un presupuesto de **hasta 4 MB por tema** (música, efectos y hasta 0,5 MB de voz). Se precargan mientras el usuario lee la lectura.
- Animación estable a 60 fps en escritorio y 30 fps o más en móviles de gama media. Se animan solo `transform` y `opacity` siempre que sea posible.
- Lighthouse de 90 o más en rendimiento y accesibilidad (móvil).
- Funciona sin conexión tras la primera carga (opcional: *service worker*).

**Compatibilidad:** últimas 2 versiones de Chrome, Edge, Firefox y Safari (incluido iOS). Anchos de 360, 768, 1024 y 1440 px.

---

## 7. Entregables

1. App web funcional (código fuente y build estático).
2. `GUIONES.md`: guion completo de los 4 actos de cada tema, con los bloques de dirección de la sección 5.7.
3. `LECTURAS.md`: las 3 lecturas, con su número de palabras.
4. `CUESTIONARIOS.md`: las 18 preguntas, con la correcta marcada, el feedback por opción y el objetivo que evalúa cada una.
5. Animaciones implementadas, con rigs de personaje reutilizables.
6. Banda sonora y SFX en `assets/audio/`, con `manifest.json` y `CREDITOS.md` completos.
7. `LOCUCION.md`: guion de locución de los 3 temas en el formato de la sección 5.9, listo para grabar, junto con `locucion.json` por tema.
8. `README.md` con instrucciones para ejecutar y desplegar, y cómo editar el contenido, el canal de reporte y los sonidos, y cómo **colocar las voces finales**.

---

## 8. Criterios de aceptación (verificables)

| # | Criterio | Cómo se verifica |
|---|---|---|
| 1 | Sin roturas de diseño | Revisión en 360, 768, 1024 y 1440 px, en vertical y horizontal |
| 2 | Cada tema tiene lectura, animación de 4 actos y quiz | Recorrido completo de los 3 temas |
| 3 | Lecturas de 250 a 350 palabras | Conteo |
| 4 | Animación de 30 s (±2,5 s), actos de 6 a 9,5 s | Duraciones calculadas por `npm run check` |
| 5 | Subtítulos sincronizados | Desfase visible de 0,3 s o menos; sin solapes |
| 6 | Audio sincronizado | Desfase entre SFX y evento visual de ±1 frame |
| 6b | Locución completa | Cada acto tiene su locución; 75–90 palabras por tema; el subtítulo coincide palabra por palabra con la voz y resalta la palabra que suena |
| 6c | Voces reemplazables | Al colocar un archivo de voz final, la animación se reajusta sin tocar el código |
| 7 | Gancho y ritmo | Gancho en los primeros 2 s; cambio visual cada 2 s o menos; cortes en el beat |
| 8 | Actuación especificada | Cada momento emocional tiene secuencia física con tiempos; ninguna etiqueta emocional sola |
| 9 | El guion no repite la lectura | Ninguna coincidencia literal de más de 8 palabras |
| 10 | Arco narrativo completo | Los 4 actos siguen gancho → ataque → señales → acción |
| 11 | Preguntas justas | Lista de verificación de la sección 4.2 cumplida en las 18 |
| 12 | Audio legal y de calidad | Cada archivo tiene licencia documentada en `CREDITOS.md`; ningún `placeholder: true` en la versión publicada; sin clipping |
| 13 | Humor responsable | Ningún gag ridiculiza a la víctima; los sonidos de "fail" nunca se usan al fallar en el quiz |
| 14 | Sin login ni datos personales | Inspección de `localStorage` y de las peticiones de red |
| 15 | Accesibilidad | Navegable solo con teclado; reduced-motion desactiva shake, glitch e impact frames; contenido comprensible sin audio; Lighthouse de accesibilidad de 90 o más |
| 16 | Rendimiento | Carga inicial de menos de 500 KB; hasta 2,5 MB por tema; Lighthouse de rendimiento de 90 o más (móvil) |
| 17 | Rigor | Sin estadísticas inventadas; recomendaciones alineadas con guías oficiales |

---

## 9. Restricciones finales
- No inventes estadísticas, casos ni afirmaciones que no se puedan verificar.
- No uses logos ni marcas reales en los ejemplos, tampoco en dominios falsos (nada de imitar bancos, paqueterías ni empresas tecnológicas reales). Usa empresas ficticias evidentes, como "NubeCorp", y dominios reservados (`example.com`) o variaciones de esas marcas ficticias.
- No uses audio con derechos de autor sin licencia, aunque sea viral.
- El humor nunca trivializa las consecuencias ni culpa a quien fue engañado.

## 10. Glosario de curvas de animación
- `ease-out-back`: entra con rebote; para *pops* y texto cinético.
- `ease-out-expo`: arranque muy rápido y frenado suave; para impactos y ondas.
- `ease-in-out-cubic`: aceleración y frenado suaves; para cámara y desplazamientos.
- `steps(n)`: saltos discretos; para glitches y efectos mecánicos.

## 11. Autorrevisión antes de entregar
- [ ] ¿Cada recomendación es correcta y prudente?
- [ ] ¿Algún término técnico se quedó sin explicar?
- [ ] ¿Cada pregunta tiene una sola respuesta indiscutible?
- [ ] ¿Algún subtítulo es demasiado largo o rápido?
- [ ] ¿Cada escena tiene acting, VFX y sonido especificados con tiempos?
- [ ] ¿Hay un gancho en los primeros 2 s de cada animación?
- [ ] ¿Cada audio tiene licencia documentada y ninguno es provisional?
- [ ] ¿Algún gag se burla de la víctima o contradice el mensaje?
- [ ] ¿La versión con movimiento reducido y sin sonido transmite todo el mensaje?
- [ ] ¿La locución suena natural leída en voz alta y cabe en 30 s a ritmo de reel?

---

## 12. Herramientas y software

**Carpeta del proyecto:** `C:\appsappTraining`

| Herramienta | Uso | Estado |
|---|---|---|
| **Node.js 20 LTS o superior** (incluye npm) | Ejecutar Vite, instalar librerías y scripts | Necesario |
| **Git** | Control de versiones | Necesario |
| **Vite** (npm) | Servidor de desarrollo y build estático | Se instala con npm |
| **GSAP** con MorphSVG y DrawSVG (npm, gratuito) | Animación, timelines, morph y dibujo de trazos | Se instala con npm |
| **Web Audio API** | Reproducción, síntesis provisional y mezcla de audio | Nativa del navegador |
| **playwright-core** (npm) | Capturas y pruebas automáticas con Chrome instalado | Se instala con npm |
| **Playwright** (npm) | Pruebas en móvil, tablet y escritorio, y capturas | Se instala con npm |
| **Lighthouse** (npm) | Medir rendimiento y accesibilidad | Se instala con npm |
| **FFmpeg** | Convertir y comprimir audio, normalizar volumen (`loudnorm`) | Recomendado |
| **Audacity** | Revisar y recortar audios; marcar tiempos de las voces finales | Recomendado para la fase 6 |
| **VS Code** | Editor | Opcional |
| **Google Chrome** | Revisión visual (también permite que Claude revise la app con la extensión Claude in Chrome) | Recomendado |

## 13. Fases de implementación

| Fase | Entregable | Hecho cuando |
|---|---|---|
| **0. Preparación** | Proyecto Vite en `C:\appsappTraining`, dependencias instaladas, estructura de carpetas, repositorio Git | `npm run dev` abre la app vacía |
| **1. Contenido** | Lecturas, cuestionarios, guiones y locución de los 3 temas | Pasan la autorrevisión de la sección 11 |
| **2. Motor** | Reproductor, línea de tiempo anclada a voz, subtítulos, voz provisional, quiz, progreso y navegación | Un tema de prueba se reproduce de principio a fin |
| **3. Animación** | Rigs de personaje, escenarios y VFX; los 4 actos de cada tema | Criterios 7, 8 y 10 cumplidos |
| **4. Sonido** | Música y SFX con licencia, mezcla y *ducking* | Criterios 6 y 12 cumplidos |
| **5. Pruebas** | Revisión en los 4 anchos, accesibilidad y Lighthouse | Todos los criterios de la sección 8, salvo la voz final |
| **6. Voces finales** | Grabaciones finales colocadas en `assets/audio/voz/` | Criterios 6b y 6c cumplidos con las voces reales |
