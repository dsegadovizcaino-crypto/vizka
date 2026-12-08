# Reacción en Cadena — reglas del proyecto (marca VIZKA · Cartucho 02)

RPG retro de 16 bits para estudiar el módulo **1249 «Química Aplicada»** y aprobar el examen tipo test
del **viernes 15/01/2027, 16:00** (40 preguntas, 60 min). Autor: Daniel Segado Vizcaíno
(principiante en programación: explicarle las cosas fácil y en español).

## Reglas de Daniel (GDD §0, obligatorias en cada sesión)
1. **Fuentes de verdad:** `docs/GDD.md` dice *qué* enseñar y *cómo*; los 5 PDF del temario son la verdad
   del contenido. Si el GDD y un PDF no coinciden, **manda el PDF**, salvo en los casos de la sección 7
   (Expedientes Contradictorios), donde el GDD explica qué hacer.
2. **Reutilizar el motor de *Almacén en Crisis*** (Cartucho 01). **No modificar nada dentro de
   `Documents\Vizka\Almacen en Crisis`.** Las mejoras de motor hechas aquí se apuntan en
   `docs/cambios-motor.md` por si Daniel quiere llevarlas allí.
3. **Arte, música y personajes 100 % originales**, generados en código. Prohibido usar sprites, mapas,
   sonidos, nombres o personajes de cualquier juego existente (si algo es MIT/CC0, a `CREDITS.md`).
4. **Motor ≠ contenido.** `src/engine/` y `src/art/` no llevan nada escrito de química. Todo el contenido
   vive en JSON en `content/quimica/`. Las mecánicas nuevas van al motor **de forma genérica**.
5. **Construir por fases** (GDD §11) y **parar al final de cada fase** para que Daniel pruebe. No empezar
   la siguiente hasta que él lo diga.
6. **Preguntas con palabras propias**, nunca copiando párrafos de los PDF. Los PDF son material de CESUR
   y **nunca entran en el proyecto** (viven aparte en `Documents\Vizka\PDF temario\1249 Quimica Aplicada\`,
   `1249_UD01.pdf`…`UD05`: leerlos siempre desde ahí).
7. Cada pregunta lleva **unidad y apartado** (`UD4-1.3`) para medir qué domina Daniel.
8. **Reglas aprendidas del Cartucho 01:**
   - **Nunca cargar, modificar ni borrar la partida guardada de Daniel** (`vizka:quimica:partida`, ni sus
     opciones `vizka:opciones`) sin preguntarle. Para probar: partida de prueba aparte en **otro puerto**
     (configuración «juego» de `.claude/launch.json` → puerto **5176**). Daniel juega en el **5174**.
   - **ZIP de copia de seguridad** (sin `node_modules` ni `dist`, con la fecha) en `Documents\Vizka` al
     terminar cada bloque grande. Comprobar el ZIP nuevo. **Guardar siempre las 3 últimas copias**: solo se
     borra la más antigua cuando haya más de 3.
   - **El juego enseña antes de preguntar**: VER → PROBAR → FALLAR SIN CASTIGO → ENTENDER (ficha con
     3 aciertos seguidos) → DEMOSTRAR (preguntas con vidas). Nunca bloques de apuntes para leer.
   - **Minijuegos desde el principio**, no se aplazan: son la parte que enseña.
   - Ningún texto en pantalla de más de **3 líneas seguidas** (la ficha del Manual: 4).
9. Si algo del GDD no está claro, **preguntar a Daniel antes de inventarlo**.

## Stack y comandos
- **Phaser 4** + **TypeScript** + **Vite**; tests con **Vitest**. 240×160, `pixelArt`, rejilla 16×16.
- `npm run dev` (jugar, puerto 5174) · `npm test` · `npm run check` (tipos) · `npm run validar`
  (contenido) · `npm run build` (web en `dist/`) · `npm run marca` (PNG del logo).
- Guardado en `localStorage` (`vizka:quimica:partida`) siempre con `try/catch`.
- Depuración: `?dia=AAAA-MM-DD` fuerza la fecha; `?tactil` muestra el mando; en dev, `window.vizka` = juego.
- Phaser 4: `RetroFont.Parse` devuelve `{data, frame, texture}`; el tamaño de `bitmapText` es el ANCHO (6).
  Los tweens van con el reloj real: al probar no adelantar fotogramas sin esperar.

## Estructura
- `src/contenido-activo.ts`: único sitio que nombra `content/quimica/`.
- `content/quimica/`: `config.json` (unidades con peso y 149 apartados reales de los índices de los PDF),
  `preguntas.json`, `practicas.json` (conceptos), `niveles.json` (misiones), `dialogos.json`, `cifras.json`,
  `mapas/explanada.json`, `mapas/lab_inorganica.json` (Zona 1), `mapas/lab_organica.json` (Zona 2),
  `mapas/lab_disoluciones.json` (Zona 3), `mapas/lab_reacciones.json` (Zona 4), `minijuegos/zona1.json` … `zona4.json` (el validador lee
  todos los `minijuegos/*.json`; cada fichero nuevo se importa también en `contenido-activo.ts`).
- Generadores: `contenido.py` + `zona1.py` + `zona2.py` + `zona3.py` + `zona4.py` + `calculos.py` + `config.py` en el scratchpad de la sesión (`gen/`); el JSON es la
  verdad: si los scripts se pierden, se edita el JSON a mano.
- `config.cobertura` = mínimo de preguntas por subapartado (4) y por introducción de bloque (2).

## Mecánicas nuevas (GDD §3.2) — motor genérico
Un concepto de `practicas.json` con campo `mecanica` no usa objetos/destinos: `Practica` lo manda a la
escena `src/engine/scenes/Mecanica.ts`. Lógica pura (sin Phaser) en `src/engine/mecanicas.ts`; límites de
texto en `src/engine/mecanica-limites.ts`; tipos en `src/engine/tipos.ts` (`MecCalcular` … `MecTrazar`).
Bucle: intro → demo (el personaje resuelve la 1.ª ronda) → rondas; fallo = humo/alarma/rebote + Tubi
(sin perder vidas); **3 rondas limpias seguidas y todas hechas** → ficha del Manual → preguntas.
- **calcular**: elegir fórmula → colocar cada dato en su hueco → convertir unidades (o «no hace falta») →
  calculadora retro (evaluador propio, sin `eval`) → elegir el resultado. `huecos[].dato` = índice del dato.
- **construir**: bloques en orden (nomenclatura); `trampas` con su `porque`.
- **ajustar**: ruedas de coeficientes y tabla de átomos verde/roja; exige coeficientes mínimos.
  Sirve también para cargas/electrones poniéndolos como «elemento» (`e⁻`).
- **valorar**: bureta (llave cerrada / gota a gota 0,5 s / rápido), viraje del indicador, «¡Viraje!» con A,
  lectura del menisco y cálculo final (opciones generadas con los `errores` típicos).
- **trazar**: diagrama P&ID con símbolos originales; tareas `senalar` (nodo/corriente) y `elegir`.
- `npm run validar` comprueba: textos que caben, que la fórmula da el resultado marcado (±2 %), que las
  ecuaciones están ajustadas y mínimas, que `veq` < bureta y que los ids del diagrama existen.
- **Laboratorio de práctica** (menú B → Laboratorio, escena `Laboratorio.ts`): repite cualquier mecánica
  cuya ficha ya se ganó, sin demo, racha, vidas, ficha ni preguntas. No cuenta para nada.
- **Modo examen sin calculadora** (Opciones, `opciones().sinCalculadora`, por defecto No): Calcular se salta
  la calculadora retro y enseña la operación para hacerla a mano. Regla de contenido: en las **misiones
  avanzadas** (pre-auditorías, Fase 3+) los números deben poder hacerse a mano (redondos, potencias de 10).
- **Nota predicha** (Ficha): «Faltan datos» hasta 150 preguntas distintas respondidas y ≥20 en cada UD.
- **Carteles con `alternativa`** (`{si, dialogo}`): si se cumple la condición, el cartel dice otro diálogo.
  Así se cierran en orden los puestos de las misiones (`si: "!mision:M1.(x-1)"`).
- **Preguntas de cálculo** (`tipo: "calculo"`) llevan siempre `calculo: {datos, expr, valores?}`: el
  validador y `tests/calculos.test.ts` recalculan la correcta (±2 %) y prohíben distractores con el mismo
  valor salvo que el texto sin números sea distinto (distractor de interpretación).
- Construir: si `de` no cabe en letra grande se pinta en normal (máx. 38 caracteres).
- La fuente tiene subíndices/superíndices (₀–₉, ⁰–⁹, ⁺, ⁻) y ⇌ Δ µ α β λ ρ σ Å ≈ ± × ÷ √: escribir
  fórmulas tal cual (`H₂SO₄`, `Cu²⁺`). `normalizar()` ya no los aplana.

## Estado
- **Fase 1 (motor adaptado): hecha y probada por Daniel.** Sus respuestas: banco E1–E5 → Laboratorio de
  práctica; Bea con Calcular y Valorar; fondo del título → la planta en la fase de pulido; nota predicha con
  «Faltan datos»; calculadora: «creo que sí, no lo tengo claro» → opción en Options.
- **Fase 2 (Zona 1, UD1): construida (6/12/2026).** Pendiente de que Daniel la pruebe.
  - Puerta Z1 de la explanada (se abre tras hablar con Ferrer) → `lab_inorganica` (24×16).
  - Nuria guía la zona; 7 puestos M1.1–M1.7 que se abren en orden; cada misión = práctica de conceptos
    (mecánicas + Colocar) → minijuegos → 18 preguntas de su bloque. Montero hace la pre-auditoría P1
    (15 preguntas, aprobar con 70 %) y da el sello 1 cuando M1.7 está hecha.
  - 126 preguntas UD1 (32 de cálculo), 29 conceptos, 8 minijuegos. E2 (Stock) se quitó: está en M1.6.
  - E3, E4, E5 siguen en la explanada hasta que sus mecánicas tengan misión de zona (UD3/UD4/UD5).
  - El concepto e1-molaridad y sus 2 preguntas UD3 quedan solo en el Laboratorio hasta la Zona 3.
  - «Gestionar» (cámara de gas en tiempo real, mapa de calor) se hizo por ahora con Calcular/Colocar/ordenar.
  - Temario NH₃ «amino»: es el **Expediente Contradictorio nº 10** (GDD §7.1); se enseña el del temario.
  - Daniel aprobó la Fase 2 (6/12/2026).
- **Fase 3 (Zona 2, UD2): construida (6/12/2026).** Pendiente de que Daniel la pruebe.
  - Puerta Z2 (arriba a la izquierda de la explanada, se abre con `sello_1`) → `lab_organica` (24×16).
  - Óscar guía; 5 puestos M2.1–M2.5 en orden; Montero hace P2 y da `sello_2` tras M2.5.
  - 120 preguntas UD2 (15 de cálculo), 21 conceptos, 7 minijuegos. Misterio: ácido acético (hidrólisis
    del éster) + acetaldehído (etanol oxidado).
  - Rarezas del temario evitadas: orden de basicidad de aminas, «parabenos halogenados», polaridad C–S.
  - Tests: 135 en verde. `npm run validar`: sin errores (254 preguntas).
  - Expedientes nº 11, 12 y 13 (GDD §7.1): basicidad de aminas, «parabenos halogenados» y polaridad C–S. Se enseña la versión del temario; hay 2 preguntas de la UD2 por expediente (6 en total) con su práctica (UD2 = 126 preguntas).
- **Fase 4 (Zona 3, UD3): construida (6/12/2026).** Pendiente de que Daniel la pruebe.
  - Puerta Z3 (arriba a la derecha de la explanada, se abre con `sello_2`) → `lab_disoluciones` (24×16).
  - Bea guía; 9 puestos M3.1–M3.9 en orden; Montero hace P3 y da `sello_3` tras M3.9.
  - 163 preguntas nuevas + 4 del banco E1/E4 = 167 UD3 (45 de cálculo, 27 %). 30 conceptos, 12 minijuegos.
  - Las misiones M3.x seleccionan por `ids` (no por apartado) para no mezclar las 4 preguntas de E1/E4.
  - **Al diluir, siempre «ácido sobre agua»** (Expediente 1): hay test que lo vigila.
  - Sin mecánicas nuevas: Gestionar/Fabricar/Inspeccionar del GDD se hicieron con Colocar, Calcular, Construir, Valorar y minijuegos.
  - Tests: 185 en verde. `npm run validar`: sin errores.
  - Daniel aprobó la Fase 4 (167 preguntas de UD3, mecánicas existentes).
- **Fase 5 (Zona 4, UD4): construida (6/12/2026).** Pendiente de que Daniel la pruebe.
  - Puerta Z4 (abajo a la derecha de la explanada, se abre con `sello_3`) → `lab_reacciones` (24×16).
  - Víctor guía; 4 puestos M4.1–M4.4 en orden; Montero hace P4 y da `sello_4` tras M4.4.
  - 105 preguntas nuevas + 2 del banco E3 = 107 UD4 (36 de cálculo, 34 %). 20 conceptos, 7 minijuegos.
  - Misiones M4.x por `ids` (no entran las 2 del banco E3). Fuente sin ø, ∝, Σ, ≫ ni superíndices de letras.
  - Calcular admite min→s y g→kg; constantes (F) van dentro de la operación.
  - Tests: 229 en verde. `npm run validar`: sin errores.
- **Fase 6 · PARTE A (Zona 5, UD5): construida (6/12/2026).** Pendiente de que Daniel la pruebe.
  - Puerta Z5 (abajo en el centro de la explanada, 2 casillas, se abre con `sello_4`) → `lab_control` (24×16, «Sala de Control»).
  - Ramón guía (Iris no se ha creado: sería un personaje nuevo); 4 puestos M5.1–M5.4 en orden; Montero hace P5 y da `sello_5` tras M5.4.
  - 115 preguntas nuevas (28/30/30/27) + 2 del banco E5 = 117 UD5 (8 de cálculo). 21 conceptos, 10 minijuegos.
  - Misiones M5.x por `ids` (no entran las 2 del banco E5). Sin tiles ni iconos nuevos.
  - **Expediente 6**: el P&ID se enseña con la versión del temario (campo = línea horizontal, panel = sin línea, DCS = discontinua; eléctrica continua, neumática discontinua, bus de puntos). Práctica `z5-pid` (Trazar) + 3 preguntas del 3.3; hay test.
  - Expediente 7 (cavitación): se enseña la versión correcta (más T = menos NPSH disponible). Expediente 4: 1.3 dice > 200 Mt, 2.4 dice > 180 Mt (cada apartado, su dato).
  - Tests: 246 en verde. `npm run validar`: sin errores.
- **Fase 6 · PARTE B (cierre): construida (6/12/2026).** Pendiente de que Daniel la pruebe; **sin verla en pantalla** (modo ahorro: sin navegador).
  - Puerta del reactor (arriba en el centro de la explanada, con `sello_5`) → `torre_reactor`. Montero guía: 3 pistas (balanza, consola, depósito) → R1 → R2 → R3.
  - Jefe R-101: barra de temperatura (`Mision.jefe`, lógica en `src/engine/jefe.ts`). R1 = 10 de UD1+UD2; R2 = 10 de UD3+UD4, 5 de cálculo, calculadora con B (`ui/calculadora.ts`); R3 = inspección en modo examen (premio `jefe_vencido`).
  - Auditoría final (`AUD`): 40 preguntas, 60 min, sin pistas, opciones barajadas. Sale en el menú B con el sello 5 y en Montero tras vencer. Auditoría infinita (`AUDI`): 100 preguntas, 5 matraces.
  - Créditos (`scenes/Creditos.ts`, texto en `config.creditos`). Tras vencer, la explanada queda sin oscuridad.
  - Cambios de motor: `jefe` en `Mision`, `creditos` en config y como acción de diálogo, calculadora en Pregunta.
  - Tests: 255 en verde. `npm run validar`: sin errores.
- Siguiente: probar en pantalla toda la Fase 6 y el juego entero; lo que falle, a arreglar.

## Copias
- ZIP en `Documents\Vizka\Reaccion en Cadena - copia AAAA-MM-DD HHMM.zip`.
