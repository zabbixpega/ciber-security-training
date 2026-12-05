# Guiones de animación

> Generado automáticamente desde `src/content` con `npm run docs`. No edites este archivo: edita el contenido.

## Phishing: El anzuelo que llega a tu bandeja

**Historia:** Alex recibe un correo de un «bono» con prisa, logo copiado y un enlace a una página falsa. Hace zoom, detecta tres señales, no hace clic, verifica por otro canal y lo reporta a TI.

### Acto 1: El anzuelo

| Campo | Contenido |
|---|---|
| Función narrativa | Gancho |
| Tiempo objetivo | 0–7.5 s (estimado: 0.0–7.5 s) |
| Mensaje clave | El phishing se disfraza de algo atractivo, conocido y urgente. |
| Transición | Whip zoom hacia la laptop de Alex (12 frames) con líneas de velocidad, en el beat. |

```
<scene anchor="vo-phishing-a1-01">
<voice who="Narrador">«¡Ganaste un bono! Tienes una hora para reclamarlo.» ¿Suena demasiado bien?</voice>
<acting>Sin personaje: el teléfono vibra y la notificación es la protagonista.</acting>
<vfx>0,0 s: el teléfono vibra (shake 3 px) y la notificación salta con pop (0→110→100 %, ease-out-back) + impact frame amarillo. 1,2 s: confetti falso y monedas que caen; reloj «1 HORA» con texto cinético que late en el beat. 3,4 s: todo se congela y se desatura en «¿Suena demasiado bien?».</vfx>
<sound>0,0 s: vibración + notificación + bass boom de estilo meme. 1,2 s: ka-ching. 3,4 s: record scratch y silencio de música 0,4 s.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-phishing-a1-02">
<voice who="Narrador">Así pesca el phishing: un engaño disfrazado de algo conocido.</voice>
<acting>Sin personaje.</acting>
<vfx>La notificación se convierte en sobre y el sobre en anzuelo (shape morph, 20 frames). Un pez-correo nada hacia el anzuelo. Título PHISHING con texto cinético y trim-path amarillo. Salida con whip zoom y líneas de velocidad.</vfx>
<sound>Whoosh en el morph; burbujas; golpe grave con el título; whip en la transición.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

### Acto 2: Todo se ve oficial

| Campo | Contenido |
|---|---|
| Función narrativa | Ataque |
| Tiempo objetivo | 7.5–15 s (estimado: 7.5–14.3 s) |
| Mensaje clave | El correo falso copia la imagen de la empresa y lleva a una página que roba tu contraseña. |
| Transición | Freeze frame con record scratch y desaturación en el beat. |

```
<scene anchor="vo-phishing-a2-01">
<voice who="Alex">¡Por fin, un bono para mí!</voice>
<acting>Emote «♥». Pupilas 1,25, cejas +8 px, sonrisa amplia; salto de 12 px con squash al aterrizar; boca que habla.</acting>
<vfx>Sparkles alrededor de Alex; corazones que flotan; luz cálida.</vfx>
<sound>Ka-ching de estilo meme + campanita.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-phishing-a2-02">
<voice who="Narrador">Logo perfecto, botón urgente… Y detrás, una página falsa que roba tu contraseña.</voice>
<acting>Alex se inclina 6° hacia la pantalla, lee con los ojos; el dedo se acerca al botón y se congela 0,3 s; escribe la contraseña con entusiasmo.</acting>
<vfx>El correo se arma por piezas con pop; brillo (shine) que recorre el botón; página de login falsa; los puntos de la contraseña vuelan como partículas hacia una sombra con ojos amarillos; viñeta roja que late.</vfx>
<sound>Clic por pieza; tic-tac; tecleo; reverse whoosh cuando vuelan los datos; risita grave de la sombra (sting).</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

### Acto 3: Hagamos zoom

| Campo | Contenido |
|---|---|
| Función narrativa | Señales y decisión |
| Tiempo objetivo | 15–22.5 s (estimado: 14.3–22.2 s) |
| Mensaje clave | Prisa, remitente con letras cambiadas y enlace que no coincide: señales de phishing. |
| Transición | Shape morph del anzuelo a un escudo con onda de choque en el drop. |

```
<scene anchor="vo-phishing-a3-01">
<voice who="Narrador">Pero mira de cerca.</voice>
<acting>Alex congelada a medio movimiento.</acting>
<vfx>Freeze frame (desaturación + marco discontinuo); entra una lupa con smear frame; zoom de cámara al correo.</vfx>
<sound>Record scratch de estilo meme + silencio de música 0,5 s.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-phishing-a3-02">
<voice who="Narrador">Prisa. Un cero en el remitente. Un enlace que no es de la empresa.</voice>
<acting>Sospecha: un párpado al 40 % y el otro al 10 %, ceja +4 px; emote «?» y luego «!».</acting>
<vfx>Tres marcas con trim-path rojo y etiquetas numeradas en el beat: reloj; «nubec0rp» (el 0 crece con texto cinético + glitch + impact frame); tooltip con la URL real.</vfx>
<sound>Thud por señal; glitch metálico en el «0»; beep de error en el enlace.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-phishing-a3-03">
<voice who="Alex">Uy… ni un clic.</voice>
<acting>Shock breve (boca en «O») → determinación: cejas hacia el centro, asentimiento, aparta la mano del trackpad.</acting>
<vfx>Anzuelo → escudo (shape morph) con onda de choque y destellos.</vfx>
<sound>Whoosh + impacto positivo; drop de la música.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

### Acto 4: Pausa, verifica, reporta

| Campo | Contenido |
|---|---|
| Función narrativa | Acción y cierre |
| Tiempo objetivo | 22.5–30 s (estimado: 22.2–29.7 s) |
| Mensaje clave | Verifica por un canal propio y reporta el correo: así nadie más cae. |
| Transición | Confetti y tarjeta final con el lema. |

```
<scene anchor="vo-phishing-a4-01">
<voice who="Narrador">Alex verifica por otro canal y reporta el correo a TI.</voice>
<acting>Alex llama a TI con el teléfono (alivio: hombros bajan, ojos cerrados 10 frames); arrastra el correo al botón de reporte.</acting>
<vfx>Llamada con el técnico de TI que asiente; el correo vuela al botón «Reportar» con smear; check verde con stroke draw-on.</vfx>
<sound>Tono de llamada; whoosh; pop de confirmación.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-phishing-a4-02">
<voice who="Narrador">Gracias al reporte, nadie más cae. Pausa, verifica, reporta.</voice>
<acting>Compañeros aparecen detrás y celebran; Alex guiña un ojo.</acting>
<vfx>Escudo grande que cubre a todo el equipo; el correo falso se rompe en partículas; lema en texto cinético al beat; confetti.</vfx>
<sound>Cristal roto suave; 0,3 s de silencio antes del lema; golpe por palabra; acorde final + sparkle.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```


---

## Malware: El intruso que se instala sin permiso

**Historia:** Alex descarga un convertidor de PDF «gratis» de un sitio no oficial y con él se cuela un bichito. Días después aparecen las señales; Alex desconecta el equipo y avisa a TI.

### Acto 1: Gratis… ¿seguro?

| Campo | Contenido |
|---|---|
| Función narrativa | Gancho |
| Tiempo objetivo | 0–7.5 s (estimado: 0.0–6.9 s) |
| Mensaje clave | Lo «gratis» de sitios no oficiales puede traer algo escondido. |
| Transición | Wipe diagonal rojo en el beat. |

```
<scene anchor="vo-malware-a1-01">
<voice who="Narrador">¿Un convertidor de PDF gratis, sin registrarte? Suena perfecto.</voice>
<acting>Alex teclea rápido con prisa (párpados al 35 %, gota de sudor).</acting>
<vfx>Navegador con búsqueda que se escribe sola; botón DESCARGAR GRATIS con pop + impact frame; flechas que parpadean (máx. 2 por segundo); brillo que recorre el botón.</vfx>
<sound>Bass boom de estilo meme; tecleo; entra el beat.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-malware-a1-02">
<voice who="Alex">¡Justo lo que necesitaba!</voice>
<acting>Emote «💡»; sonrisa amplia, salto de 10 px, clic con energía.</acting>
<vfx>Onda en el clic (ripple); barra de descarga que se llena.</vfx>
<sound>Clic + ding.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-malware-a1-03">
<voice who="Narrador">Cuidado: puede traer un pasajero escondido.</voice>
<acting>Alex no se da cuenta: sigue sonriendo.</acting>
<vfx>Un bichito asoma detrás del botón, guiña y se esconde (squash & stretch); viñeta oscura breve.</vfx>
<sound>Sting de suspenso «dun dun dun» de estilo meme; pasos sigilosos.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

### Acto 2: El intruso

| Campo | Contenido |
|---|---|
| Función narrativa | Concepto y ataque |
| Tiempo objetivo | 7.5–15 s (estimado: 6.9–14.3 s) |
| Mensaje clave | Malware es software que daña, espía o roba; entra por descargas no oficiales, adjuntos y USB. |
| Transición | Glitch de 12 frames con rótulo «Días después». |

```
<scene anchor="vo-malware-a2-01">
<voice who="Narrador">Eso es malware: programas que dañan, espían o roban datos.</voice>
<acting>Alex se estira satisfecha; detrás, el bichito se cuela en la laptop y se acomoda en una hamaca.</acting>
<vfx>Título MALWARE con texto cinético; tres variantes (virus, troyano, espía) entran con pop en el beat.</vfx>
<sound>Pasos sigilosos; un pop por variante; golpe grave con el título.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-malware-a2-02">
<voice who="Narrador">Entra por descargas no oficiales, adjuntos inesperados y memorias USB desconocidas.</voice>
<acting>Sin acting principal.</acting>
<vfx>Tres puertas se abren en el beat; por cada una asoma un bichito; líneas punteadas que se dibujan hacia la laptop.</vfx>
<sound>Puerta que rechina + pop por vía; latido grave.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

### Acto 3: Algo no cuadra

| Campo | Contenido |
|---|---|
| Función narrativa | Señales y decisión |
| Tiempo objetivo | 15–22.5 s (estimado: 14.3–21.9 s) |
| Mensaje clave | Lentitud, ventanas extrañas y antivirus apagado son señales de alerta. |
| Transición | Onda de choque desde Alex en el drop. |

```
<scene anchor="vo-malware-a3-01">
<voice who="Narrador">Días después, algo no cuadra.</voice>
<acting>Alex frunce el ceño; emote «?».</acting>
<vfx>Rótulo «Días después…»; la luz cambia a tarde; spinner lento en la laptop.</vfx>
<sound>Glitch de transición; sting suave.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-malware-a3-02">
<voice who="Narrador">El equipo va lentísimo. Aparecen ventanas raras. El antivirus se apagó solo.</voice>
<acting>Impaciencia (tamborileo) → miedo (retroceso, pupilas 0,6, parpadeo rápido, temblor) → shock (salto, boca en «O»).</acting>
<vfx>Laptop que vibra y suelta vapor; pop-ups en cascada con rebote; el escudo del antivirus se agrieta (glitch + impact frame); viñeta roja.</vfx>
<sound>Ventilador que sube de tono; pop por ventana; bass boom + glitch metálico.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-malware-a3-03">
<voice who="Alex">Esto no es normal.</voice>
<acting>Determinación: cejas hacia el centro, postura erguida, asentimiento; emote «!».</acting>
<vfx>Onda de choque desde Alex; los pop-ups se congelan y se inclinan.</vfx>
<sound>Impacto positivo; drop de la música.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

### Acto 4: Desconecta y avisa

| Campo | Contenido |
|---|---|
| Función narrativa | Acción y cierre |
| Tiempo objetivo | 22.5–30 s (estimado: 21.9–29.7 s) |
| Mensaje clave | Desconecta de la red y avisa; descarga solo de sitios oficiales y actualiza. |
| Transición | Confetti y tarjeta final. |

```
<scene anchor="vo-malware-a4-01">
<voice who="Narrador">Desconecta el equipo de la red y avisa a TI ya.</voice>
<acting>Alex tira del cable (anticipación + smear), toma el teléfono; alivio al ver al técnico.</acting>
<vfx>Wifi tachado; el enchufe sale volando y rebota; el bichito queda atrapado en una burbuja; llamada con el técnico de TI.</vfx>
<sound>Clic de desconexión; bonk de estilo meme cuando el bichito choca con la burbuja; tono de llamada; ding.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-malware-a4-02">
<voice who="Narrador">Y para la próxima: solo sitios oficiales y todo actualizado.</voice>
<acting>Alex marca cada consejo con el dedo y guiña al final.</acting>
<vfx>Dos tarjetas con check (stroke draw-on): «Sitios oficiales» y «Actualizaciones»; lema DESCONECTA Y AVISA; confetti.</vfx>
<sound>Pop + ding por tarjeta; acorde final + sparkle.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```


---

## Ransomware: Cuando tus archivos se vuelven rehenes

**Historia:** Alex encuentra sus archivos con candado y una nota de rescate. Vemos cómo entró (una falsa factura), por qué no pagar y cómo TI restaura todo gracias a un respaldo 3-2-1.

### Acto 1: Lunes, 9 a. m.

| Campo | Contenido |
|---|---|
| Función narrativa | Gancho |
| Tiempo objetivo | 0–7.5 s (estimado: 0.0–6.5 s) |
| Mensaje clave | Archivos que no abren y una nota que pide pago. |
| Transición | Glitch y zoom a la nota de rescate en el beat. |

```
<scene anchor="vo-ransomware-a1-01">
<voice who="Narrador">Lunes, nueve de la mañana. Alex abre su carpeta… y ningún archivo abre.</voice>
<acting>Alex llega con café y tararea; doble clic confiada; al fallar se congela (taza suspendida 2 frames).</acting>
<vfx>Rótulo «LUNES · 9:00»; vapor del café; archivos que tiemblan al clic y cambian a «bloqueado» con steps().</vfx>
<sound>Pájaros y ambiente de oficina; sorbo de café; error suave por archivo.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-ransomware-a1-02">
<voice who="Alex">¿Bloqueado? ¿Todo?</voice>
<acting>Miedo: pupilas 0,6, parpadeo rápido, retroceso, gota de sudor, temblor; emote «💦».</acting>
<vfx>Zoom rápido a la cara de Alex (punch-in).</vfx>
<sound>Golpe grave.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-ransomware-a1-03">
<voice who="Narrador">«Paga para recuperarlos.»</voice>
<acting>Shock: boca en «O», cejas +8 px.</acting>
<vfx>Nota de rescate con impact frame + screen shake + cuenta regresiva roja con stroke draw-on; viñeta roja que late.</vfx>
<sound>Bass boom de estilo meme + alarma corta; tic-tac.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

### Acto 2: El candado

| Campo | Contenido |
|---|---|
| Función narrativa | Concepto y ataque |
| Tiempo objetivo | 7.5–15 s (estimado: 6.5–14.3 s) |
| Mensaje clave | El ransomware es malware que secuestra tus archivos y pide rescate; suele entrar por un adjunto engañoso. |
| Transición | Avance rápido de vuelta al lunes con líneas de velocidad. |

```
<scene anchor="vo-ransomware-a2-01">
<voice who="Narrador">Es ransomware: malware que secuestra tus archivos y pide un rescate.</voice>
<acting>Alex mira la nota con preocupación (cejas hacia arriba en el centro).</acting>
<vfx>Título RANSOMWARE con texto cinético; cadenas que se dibujan alrededor de la carpeta.</vfx>
<sound>Cadenas + candado.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-ransomware-a2-02">
<voice who="Narrador">Llegó en una falsa factura y le puso candado a todo.</voice>
<acting>Flashback: Alex, cansada el viernes, abre el adjunto y acepta un aviso sin mirar.</acting>
<vfx>Rebobinado con líneas de escaneo; adjunto «factura_pendiente.doc» con aviso amarillo; candados que caen sobre cada archivo en el beat.</vfx>
<sound>Rebobinado de cinta; clic; candado por archivo en el beat; ka-ching irónico de estilo meme.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

### Acto 3: ¿Pagar?

| Campo | Contenido |
|---|---|
| Función narrativa | Decisión |
| Tiempo objetivo | 15–22.5 s (estimado: 14.3–21.4 s) |
| Mensaje clave | Pagar no garantiza nada y financia el delito: desconecta y avisa. |
| Transición | Shape morph de la nota a un escudo en el drop. |

```
<scene anchor="vo-ransomware-a3-01">
<voice who="Narrador">La cuenta regresiva presiona. ¿Pagar? No garantiza recuperar nada y financia el delito.</voice>
<acting>Tensión (párpados al 35 %, mano hacia el botón PAGAR) → duda (se detiene a medio camino).</acting>
<vfx>Botón PAGAR que late; dos razones tachadas con trim-path; el botón se agrieta y se cae.</vfx>
<sound>Latido acelerado; thud por razón; sad trombone de estilo meme sobre el botón (no sobre Alex).</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-ransomware-a3-02">
<voice who="Alex">No pago. Desconecto y aviso a TI.</voice>
<acting>Determinación: cejas hacia el centro, asentimiento; tira del cable (smear); emote «!».</acting>
<vfx>La nota se transforma en escudo (shape morph) con onda de choque.</vfx>
<sound>Clic de desconexión + impacto positivo; drop de la música.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

### Acto 4: El superpoder 3-2-1

| Campo | Contenido |
|---|---|
| Función narrativa | Acción y cierre |
| Tiempo objetivo | 22.5–30 s (estimado: 21.4–28.5 s) |
| Mensaje clave | Un respaldo 3-2-1 salva el día: 3 copias, 2 medios, 1 desconectada. |
| Transición | Confetti y tarjeta final. |

```
<scene anchor="vo-ransomware-a4-01">
<voice who="Narrador">TI restaura todo desde el respaldo.</voice>
<acting>El técnico de TI entra y saluda; Alex exhala aliviada (ojos cerrados 10 frames).</acting>
<vfx>Los candados se abren en cascada; los archivos recuperan su color con destellos.</vfx>
<sound>Candado que se abre por archivo + sparkle.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

```
<scene anchor="vo-ransomware-a4-02">
<voice who="Narrador">La regla tres, dos, uno: tres copias, dos medios distintos y una desconectada.</voice>
<acting>Alex posa como superhéroe y guiña al final.</acting>
<vfx>3 · 2 · 1 con texto cinético en el beat; 3 documentos, disco + nube, disco con el cable cortado; lema RESPALDA · ACTUALIZA · AVISA; confetti.</vfx>
<sound>Golpe por número; ding por elemento; acorde final + sparkle.</sound>
<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>
</scene>
```

