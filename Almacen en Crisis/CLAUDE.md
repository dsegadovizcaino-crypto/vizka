# Almacén en Crisis — reglas del proyecto (marca VIZKA)

RPG retro de 16 bits para estudiar el módulo 1257 «Almacenamiento y Distribución en el
Laboratorio» y aprobar el examen tipo test del **viernes 15/01/2027, 19:00–20:00**.
Autor: Daniel Segado Vizcaíno (principiante en programación: explicarle las cosas fácil y en español).

## Fuentes de verdad
- `docs/GDD.md` (copia del GDD) es la guía de TODO el proyecto.
- Los 5 PDF (`1257_UD01.pdf` … `1257_UD05.pdf`, en Descargas de Daniel) son la verdad del contenido.
  **Si el GDD y un PDF no coinciden, manda el PDF.**
- Los PDF son material de CESUR: **nunca** se copian dentro del juego ni al repositorio.

## Stack
- **Phaser 4** (API de Phaser 4, no ejemplos viejos de Phaser 3) + **TypeScript** + **Vite**. Tests con **Vitest**.
- Resolución base **240×160**, escalado entero, `pixelArt: true` (sin suavizado). Rejilla de **16×16 px**.
- Guardado en `localStorage` siempre dentro de `try/catch`.
- Comandos: `npm run dev` (jugar), `npm test` (tests), `npm run validar` (banco de preguntas),
  `npm run check` (tipos), `npm run build` (web estática en `dist/`), `npm run marca` (PNG del logo/iconos).

## Separación motor / contenido (no negociable)
- `src/engine/` y `src/art/` = motor genérico. **No contienen nada escrito de la asignatura**
  (ni preguntas, ni nombres de personajes, ni textos de diálogo, ni apartados).
- Todo el contenido vive en `content/almacenamiento/` (JSON): `config.json`, `preguntas.json`,
  `dialogos.json`, `niveles.json`, `mapas/`, `minijuegos/`.
- El motor carga la asignatura activa desde `src/contenido-activo.ts` (único punto que nombra la carpeta).
  Otra asignatura = otra carpeta `content/<asignatura>/` sin tocar el motor.

## Arte y sonido
- **Todo original**: sprites, tiles, fuente pixel, logo, sonidos y música se generan en código
  (`src/art/`, `src/engine/systems/audio.ts`). Prohibido usar sprites, mapas, sonidos, nombres
  o personajes de juegos existentes, y fuentes o recursos de terceros de licencia dudosa
  (si alguna vez se usa algo MIT/CC0, anotarlo en `CREDITS.md`).
- Marca VIZKA: V, I, Z, A en azul `#1F5FD6` (brillo `#4F8BEF`); K en verde `#146B3A` (brillo `#2E9E5B`);
  contorno `#14141C`; crema `#F4F1E8`. Bordes de cajas y botones con azul y verde Vizka.

## Aprender haciendo (regla de Daniel, obligatoria en TODAS las misiones y fases)
Cada concepto se enseña con este bucle; nunca con bloques de apuntes:
1. **VER:** un personaje hace la acción una vez delante del jugador, con 1 frase como mucho.
2. **PROBAR:** el jugador lo hace él mismo con objetos del juego (colocar, arrastrar, elegir, sellar,
   combinar), con las mecánicas del GDD §3.2.
3. **FALLAR SIN CASTIGO:** en la práctica NO se pierden vidas. Al fallar hay consecuencia visual
   (humo, alarma, el objeto vuelve a su sitio) y Tubi explica la regla en 1-2 líneas.
4. **ENTENDER:** con 3 aciertos SEGUIDOS de un concepto se desbloquea su **Ficha del Manual** (máx. 4
   líneas), que se guarda en el menú **Manual del técnico**. Es de consulta, nunca lectura obligatoria.
5. **DEMOSTRAR:** solo después de practicar vienen las preguntas tipo test de ese concepto (con vidas).

Reglas:
- Prohibido mostrar bloques de texto de más de 3 líneas seguidas (la ficha: 4). Si hay que explicar
  más, se parte en acciones. Las explicaciones de las preguntas practicadas: máx. 3 líneas.
- Cada dato del temario que salga en una pregunta se ha practicado antes con una acción del juego.
- Nunca se pregunta algo que el juego no haya enseñado (salvo en el modo Auditoría final). El motor
  lo garantiza con `preguntaEnsenada()` en misiones, Turno de noche y entrenamiento.
- Dónde vive: conceptos en `content/almacenamiento/practicas.json` (`destinos`, `objetos` con `porque`,
  `ficha`, `preguntas`); la misión lista sus conceptos en `practica`. Motor: `src/engine/practicar.ts`
  y `src/engine/scenes/Practica.ts` / `Manual.ts`. Iconos de objetos: `src/art/iconos.ts`.
- `npm run validar` da ERROR si una misión con práctica pregunta algo que ningún concepto enseña, si una
  pregunta la enseñan dos conceptos o si un texto no cabe.
- Para dominar un concepto hacen falta 3 aciertos SEGUIDOS **y** haber colocado bien cada objeto al menos
  una vez (así se practican todos los datos). Cada pregunta la enseña UN solo concepto.
- Las pre-auditorías (P1, P2…) no tienen práctica propia: preguntan solo lo ya practicado en su zona.
- Ya no existen las lecciones de texto ni la pantalla de Apuntes: no volver a crearlas.

## Preguntas
- **Con palabras propias**, nunca copiando párrafos de los PDF.
- Formato del GDD §4.1: `id` (`UD1-3.1-004`), `unidad`, `apartado`, `tema`, `dificultad` (1–3),
  `enunciado`, 4 `opciones`, `correcta` (índice 0–3), `explicacion` (corta), `trampa`, `origen`, `mision`.
- Una sola correcta, sin ambigüedad; distractores basados en confusiones reales del temario.
- Cada pregunta lleva unidad y apartado. Las opciones se barajan en cada aparición.
- Si el temario se contradice entre unidades (colores UD2/UD4, temperaturas, humedad…), la pregunta
  dice el contexto («según la UD4…») y se apunta en la misión «Expedientes Contradictorios».
- Pasar `npm run validar` después de tocar `preguntas.json`.

## Construir por fases (GDD §11)
1. Motor base · 2. Nivel 1 + 160 preguntas UD1 · 3. Nivel 2 · 4. Nivel 3 · 5. Niveles 4, 5 y jefe final · 6. Pulido.
- **Parar al final de cada fase** para que Daniel pruebe. No empezar la siguiente hasta que la anterior funcione.
- Prioridad si falta tiempo: preguntas + Turno de noche + Auditoría final > minijuegos > gráficos y música.

## La partida de Daniel (regla obligatoria)
- **Nunca** cargar, modificar ni borrar la partida guardada de Daniel (`vizka:almacenamiento:partida` en el
  navegador, en cualquier puerto donde juegue) sin preguntarle antes. Tampoco sus opciones (`vizka:opciones`).
- Para probar, usa una partida de prueba aparte: abre el juego en otro puerto (p. ej. `npx vite --port 5175`;
  cada puerto tiene su propio almacenamiento) y crea allí una partida nueva. Nunca pruebes en el 5173.

## Notas técnicas
- Phaser 4: `RetroFont.Parse` ya devuelve `{data, frame, texture}` (se pasa tal cual a `cache.bitmapFont.add`),
  y el tamaño de `bitmapText` es el ANCHO de celda (6), no el alto.
- Depuración: `?dia=AAAA-MM-DD` fuerza la fecha; `?tactil` muestra el mando; en `npm run dev`, `window.vizka` = juego.
- Escalado entero si cabe ≥2×; en móviles estrechos, el mayor tamaño que quepa.

## Estado
- **Fase 1 (motor base): construida** y probada por Daniel.
- **Fase 2 (Zona 1, UD1): construida.** Mapa `almacen`, misiones M1.1–M1.7, pre-auditoría P1 (da `sello_1`
  y abre la Zona 2), 195 preguntas UD1. Minijuegos de la Zona 1 aplazados (prioridad GDD);
  M1.2 usa la inspección de 8 fallos «?». Probada por Daniel.
- **Fase 3 (Zona 2, UD2): construida.** Mapa `sala` (baldas de colores, campana, zona de bioseguridad con Hugo,
  cinta de muestras), misiones M2.1–M2.4, ronda de 6 parejas incompatibles «?» antes de M2.3, pre-auditoría P2
  (da `sello_2`), 111 preguntas UD2. Contenido UD2 generado con los scripts del scratchpad `ud2/`.
  Pendiente de que Daniel la pruebe y confirme para empezar la Fase 4.
- **Rediseño «aprender haciendo»: hecho en TODAS las misiones** (M0, M1.1–M1.7, M2.1–M2.4). 71 conceptos
  en `practicas.json` que cubren las 306 preguntas de UD1 y UD2 (93 con la UD3); lecciones y Apuntes borrados del motor.
  Explicaciones de preguntas ≤3 líneas. Generado con los scripts del scratchpad `practica/` (m0, ud1, ud2, todas).
  Probado por Daniel.
- **Fase 4 (Zona 3, UD3): construida.** Mapa `muelle` (persianas y camiones de ENTRADA/SALIDA, mesa de revisión,
  jaula de cuarentena con valla amarilla, archivo), personajes Lucía (calidad) y Rafa (transportista),
  inspección de 5 bultos «?» antes de M3.1, misiones M3.1–M3.4 con 22 conceptos de práctica, pre-auditoría P3
  (12 preguntas, 70 %, da `sello_3`), 90 preguntas UD3. Generado con `practica/ud3.py`, `q_ud3.py`, `zona3.py`
  y `gen-muelle.mjs` del scratchpad. Probada por Daniel.
- **Fase 5 (Zonas 4 y 5 + jefe final): construida.** Mapas `oficina` (Lucía y Sergio, M4.1–M4.5, P4 → `sello_4`,
  5 «?» y carpeta «Expedientes Contradictorios» con `flag:contradicciones_ok`), `taller` (Carmen y Marta, M5.1–M5.4,
  P5 → `sello_5`, 5 «?») y `torre` (se abre con P1–P5; Valdés: T1 documental UD3+UD1, 10 «?» de inspección, T2 UD1+UD2+UD4,
  T3 = Auditoría final en modo examen → `certificado`; después, AUD = Auditoría infinita). 84 preguntas UD4 y 72 UD5,
  49 conceptos nuevos (142 en total). Generado con `practica/comun45.py`, `ud4.py`, `ud5.py`, `zona45.py` y `gen-z45.mjs`.
  Daniel pasó a la Fase 6 sin informar de fallos.
- **Modo examen** (`examen: true` en la misión): reparte `numPreguntas` del config por el `peso` de cada unidad
  (`repartoPorPeso`), cronómetro `duracionMin`, sin pistas, sin matraces y sin explicaciones hasta el final
  (al acabar: nota por UD y «Repasar fallos»). Es el único modo que puede preguntar algo no practicado.
  `preguntas.unidades: [..]` permite misiones de varias unidades.
- **Fase 6 (pulido): construida.** Pendiente de que Daniel la pruebe (en el móvil, instalada).
  - **Música** chiptune original en `src/engine/systems/musica.ts` (temas genéricos: titulo, alegre, misterio,
    fluido, ritmo, calma, energia, solemne, combate, noche, victoria). Cada mapa elige el suyo con `"musica"`;
    Pregunta pone combate / noche / solemne (examen) y victoria al superar.
  - **Opciones** (título y menú B): música y efectos sí/no (`vizka:opciones` en localStorage), exportar/importar
    partida (.json) y exportar respuestas (.csv con «;» y BOM, para Excel). Código: `systems/archivo.ts`, `scenes/Opciones.ts`.
  - **PWA**: `scripts/pwa.ts` (plugin de Vite) escribe `manifest.webmanifest` y `sw.js` en `dist/` al hacer build;
    `main.ts` registra el service worker solo en producción. Probar con `npx vite preview` (configuración «publicada»).
    Para instalarlo en el móvil hace falta subir `dist/` a una web con HTTPS.
  - **Contrarreloj de inspección** (`contrarreloj` en el mapa): la torre pide los 10 «?» (`insp_01…10`) en 90 s; el reloj
    se para mientras se lee; si se acaba, Tubi lo explica y los «?» vuelven (sin castigo). El validador avisa si el
    prefijo coincide con carteles de otro mapa (antes `fallo_` chocaba con el almacén).
  - Los generadores viejos de mapas (`gen-almacen/sala/muelle.mjs`) no escriben `"musica"`: si se vuelven a usar, añadirla.
- **Minijuegos de la Zona 1 y «Cifras de Oro» (5/12/2026): construidos.** Pendiente de que Daniel los pruebe.
  - Motor genérico `src/engine/scenes/Minijuego.ts` con 3 tipos: `memoria` (parejas), `ordenar` (pasos) y
    `elegir` (encargos con opciones). Lógica pura y límites en `src/engine/minijuegos.ts`. Siguen el bucle VER
    (el personaje resuelve el primer paso) → PROBAR → fallar sin castigo (Tubi explica, máx. 2 líneas).
  - Contenido en `content/almacenamiento/minijuegos/zona1.json` (11 minijuegos); la misión los lista en
    `"minijuegos"`. Orden de una misión: práctica → minijuegos → preguntas (`src/engine/flujo.ts`). Superado =
    flag `mj:<id>`; no se repite salvo al repasar (`practica:` en diálogos), y entonces B lo salta ("B: saltar"). Menú B → «Minijuegos» para rejugarlos.
  - `content/almacenamiento/cifras.json`: 81 cifras (una pregunta cada una). Se gana con 3 aciertos SEGUIDOS de sus
    preguntas en cualquier modo (flag `oro:<id>`, aviso en Pregunta). Menú B → «Cifras de Oro» (A = repasar la UD,
    solo preguntas ya enseñadas). Cifra ≤10 caracteres y texto ≤25 (lo comprueba el validador).
  - Arreglos: menú de pausa más ancho; `paginar()` reparte las líneas entre páginas (sin palabras sueltas);
    en móvil horizontal la cruceta va a la izquierda y A/B a la derecha (CSS en `index.html` + `zoomEntero()`).
  - Para probar en el navegador: los tweens de Phaser van con el reloj real; no adelantar fotogramas con `g.step`
    sin esperar tiempo de verdad.
- **Copias:** al terminar cada bloque grande de cambios, ZIP nuevo en `Documents\Vizka` (sin node_modules ni dist,
  con la fecha); borrar el anterior solo tras comprobar el nuevo.
- **Carpeta del proyecto:** `Documents\Vizka\Almacen en Crisis` (copia de seguridad en ZIP en `Documents\Vizka`;
  PDF del temario aparte en `Documents\Vizka\PDF temario`, nunca dentro del proyecto).
- **Preguntas añadidas a mano en el JSON (5/12/2026)** para cubrir UD4 2.3, UD4 5.2 y UD5 1.2: `UD4-2.3-004/005`,
  `UD4-5.2-004/005`, `UD5-1.2-004/005`, con un objeto de práctica nuevo en `ud4-seguimiento`, `ud4-wms` y `ud5-elegir`.
  Los generadores del scratchpad (`ud4.py`, `ud5.py`) NO las tienen: si se regenera, volver a añadirlas.
