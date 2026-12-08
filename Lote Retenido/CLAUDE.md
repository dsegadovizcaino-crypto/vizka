# Lote Retenido — reglas del proyecto (marca VIZKA · Cartucho 03)

RPG retro de 16 bits para estudiar el módulo **1251 «Pruebas Fisicoquímicas»** (CESUR) y aprobar el examen
tipo test del **viernes 15/01/2027, 17:00** (40 preguntas, 60 min; justo después de Química Aplicada).
Nació como versión **LITE** (un solo mapa, todo el esfuerzo en las preguntas); desde el 6/12/2026 Daniel
quiere la **misma calidad que *Reacción en Cadena*** (ver regla 9).
Autor: Daniel Segado Vizcaíno (principiante en programación: explicarle las cosas fácil y en español).

## Reglas de Daniel (GDD §0, obligatorias en cada sesión)
1. **Fuentes de verdad:** `docs/GDD.md` (copia de `Documents\Vizka\GDD Lote Retenido.md`; **no se redacta**
   desde aquí) dice *qué* y *cómo*; los 6 PDF del temario son la verdad del contenido. Si no coinciden,
   manda el PDF, salvo en los Expedientes Contradictorios (GDD §7).
2. **No modificar** `Documents\Vizka\Reaccion en Cadena` ni `Almacen en Crisis`. Las mejoras de motor hechas
   aquí se apuntan en `docs/cambios-motor.md`.
3. **Arte, música y personajes originales**, generados en código. **Sin tiles, sprites, iconos ni música
   nuevos** en esta versión LITE (se reutiliza lo que hay).
4. **Motor ≠ contenido.** `src/engine/` y `src/art/` no llevan nada de fisicoquímica. Todo el contenido vive
   en JSON en `content/fisicoquimica/`. Las mecánicas nuevas van al motor **de forma genérica**.
5. **Construir por fases** (§12, abajo) y **parar al final de cada fase** (tests, `npm run validar`, ZIP,
   informe de **15 líneas como máximo**). No empezar la siguiente hasta que Daniel lo diga.
6. **Preguntas con palabras propias**, nunca copiando párrafos. Los PDF **nunca entran en el proyecto ni en el
   ZIP**: viven en `Documents\Vizka\PDF temario\1251 Pruebas Fisicoquimicas\` (`1251_UD01.pdf`…`UD06`).
7. Cada pregunta lleva unidad y apartado (`UD1-3.2-001`) y misión (`M1.3`).
8. **Reglas aprendidas (Cartuchos 01 y 02):**
   - **Nunca cargar, modificar ni borrar la partida guardada de Daniel** (`vizka:fisicoquimica:partida`, ni
     `vizka:opciones`) sin preguntarle. Daniel juega en el puerto **5175**; las pruebas van en el **5177**
     (configuración «juego» de `.claude/launch.json`).
   - **ZIP de copia** `Documents\Vizka\Lote Retenido - copia AAAA-MM-DD HHMM.zip` (sin `node_modules`,
     `dist` ni PDF) al terminar cada fase. Comprobarlo. **Guardar siempre las 3 últimas.**
   - **Enseñar antes de preguntar:** VER → PROBAR → FALLAR SIN CASTIGO → ENTENDER (ficha tras 3 rondas
     limpias) → DEMOSTRAR (preguntas con 5 matraces). Toda pregunta la enseña algún concepto de la misión.
   - **Minijuegos desde el principio.** Ningún texto en pantalla de más de **3 líneas** (ficha: 4 líneas de máx. **32** letras).
   - Las opciones se barajan al preguntar (la correcta no tiene posición fija).
9. **~~Modo ahorro (GDD §0.3)~~ ANULADO por Daniel el 6/12/2026:** el juego deja de ser LITE y debe tener la
   **misma calidad que Reacción en Cadena** (Cartucho 02). Ya se puede usar el navegador para probar (puerto
   **5177**, partida de prueba) y crear tiles, iconos, música y mecánicas propios del Cartucho 03 (todo
   original). Las reglas heredadas del GDD §0.4 siguen todas. Lo que diga el GDD sobre «LITE», «un solo mapa»
   o «sin arte nuevo» queda sustituido por el plan de mejora que apruebe Daniel.
10. Si algo del GDD no está claro, **preguntar a Daniel antes de inventarlo**.

## Stack y comandos
- **Phaser 4** + **TypeScript** + **Vite**; tests con **Vitest**. 240×160, `pixelArt`, rejilla 16×16.
- `npm run dev` (puerto 5175) · `npm test` · `npm run check` (tipos) · `npm run validar` (contenido) ·
  `npm run build` (web en `dist/`).
- Depuración: `?dia=AAAA-MM-DD` fuerza la fecha; `?tactil` muestra el mando; en dev, `window.vizka` = juego.

## Estructura
- `src/contenido-activo.ts`: único sitio que nombra `content/fisicoquimica/` (y los ficheros de mapas y
  minijuegos que se importan: **cada fichero nuevo hay que añadirlo aquí**; el validador lee todos).
- `content/fisicoquimica/`: `config.json` (6 UD con objetivo de preguntas; apartados de UD1 reales),
  `preguntas.json`, `practicas.json` (conceptos `b1-…` a `b6-…`), `niveles.json` (misiones y bancos B1–B6),
  `dialogos.json`, `cifras.json`, `formulas.json`, `expedientes.json`, `mapas/lab_qc.json`, `sala_b1…6.json` y
  `sala_enac.json`, `minijuegos/banco1.json` … `banco6.json`.
- Los JSON se generaron con scripts temporales (scratchpad de la sesión, `gen/`): **el JSON es la verdad**;
  si se pierden los scripts, se edita el JSON a mano.
- `config.cobertura` = mínimo por subapartado (**4**) y por introducción de bloque (**2**); lo comprueba `validar`
  y el test «Cobertura mínima». Desde la Fase D lo cumplen los seis bancos. Las preguntas nuevas se **añaden al
  final** (`gen/b1_extra.mjs`, `b2_extra`, `b3_extra`) para que los id antiguos (los usa la partida) no cambien.
- Minijuegos: memoria, ordenar, elegir y (Fase G) clasificar, formula e intruso.
- Mecánicas del motor: Colocar, calcular, construir, ajustar, valorar, trazar y **medir** (modos `meseta` desde F3A y
  `cronometro` desde la Fase B, `alinear` (refractómetro) e `igualar` (polarímetro) desde la Fase C; ver
  `docs/cambios-motor.md`). La calculadora tiene una 6.ª fila `sen asen cos tan atan` (en grados). El Banco 1 usa Colocar, calcular y construir; el Banco 3 añade Medir y Trazar. Preguntas `tipo: "calculo"` llevan `calculo: {datos, expr}`.
- Fuente: subíndices/superíndices, `⇌ Δ µ α β γ ν η θ τ λ π ρ σ Ω ≈ ± × ÷ √` y `⚠` (marca los expedientes).
  **No existen** χ, ε, ω, φ, ∝ ni la `μ` griega (usar `µ`): el test «fuente» avisa de cualquier carácter que falte.

## Cómo se juega el mapa (Fase E)
- **Recepción de Nexo QC** (`mapas/lab_qc.json`, 27×19; conserva el id `lab_qc` para que valgan las partidas viejas):
  entrada a la izquierda, Ferrer espera ahí hasta presentarse, Tubi en el mostrador, Montero a la derecha y la
  vitrina de sellos. Arriba, las puertas de los Bancos 1–3; abajo, las de los Bancos 4–6 (color de cada banco).
  La del Banco 1 se abre tras hablar con Ferrer (`flag:qc_intro`); las demás, tras la M1.1.
- **Una sala por banco** (`mapas/sala_b1.json` … `sala_b6.json`, 24×17): el guía del banco, **un puesto por misión**
  (mesa con su equipo y marca «?») que se abre en orden (el primero, tras hablar con el guía en los Bancos 2–6) y el
  **atril de la pre-auditoría** junto a la salida (se abre con la última misión). Cada puesto: Empezar / Repetir /
  Repasar desde la práctica. La sala se va aclarando con las misiones hechas (`oscuridad`).
- Los mapas los genera `gen/mapas.mjs` (+ `bajarUnaFila`: la fila de arriba la tapa el HUD). Tiles propios en
  `src/art/tiles-lote.ts`. Ya no hay menús de banco (`b1`, `b1_mis`…): todo va por puestos, como en el Cartucho 02.
- La acción **`dialogo:ID`** de los diálogos sigue en el motor (la usaban los menús de banco).

## Misiones (GDD §5)
| Banco | UD | Misiones | Preguntas objetivo |
|---|---|---|---|
| B1 Orden en el laboratorio | 1 | M1.1 Instalaciones y equipos (15) · M1.2 Mantenimiento (14) · M1.3 PRL y residuos (14) · M1.4 Estructura y estados (14) · M1.5 Propiedades físicas (14) · M1.6 Diagramas de fase (14) · M1.7 Coligativas (14) · M1.8 Líquidos (14) · M1.9 Óptica e isomería (14) · P1 | 127 (10 de cálculo) |
| B2 Materiales para el satélite | 2 | M2.1 Densidad de líquidos y sólidos (18) · M2.2 Temperatura y densidad (14) · M2.3 Densidad de gases (15) · M2.4 Propiedades térmicas (18) · M2.5 Electricidad básica (14) · M2.6 Medir conductividad (14) · M2.7 Magnetismo (14) · M2.8 Ensayos magnéticos (14) · M2.9 Equipos y seguridad (14) · P2 | 135 (29 de cálculo) |
| B3 Sublimar sin quemar | 3 | M3.1 Equilibrios L-V, S-L y S-V (15) · M3.2 Diagrama del agua (16) · M3.3 Sublimación (16) · M3.4 Equipos de temperatura y presión (14) · P3 | 61 (8 de cálculo) |
| B4 El soluto misterioso | 4 | M4.1 Propiedades coligativas (21) · M4.2 Peso molecular (18) · M4.3 Actividad (14) · M4.4 Presión osmótica (16) · M4.5 Equipos y seguridad (14) · P4 | 83 (22 de cálculo) |
| B5 El detergente retenido | 5 | M5.1 Definiciones (19) · M5.2 Leyes de la viscosidad (19) · M5.3 Viscosímetros (19) · M5.4 Tensión superficial (18) · M5.5 Equipos y seguridad (18) · P5 | 93 (22 de cálculo) |
| B6 El jarabe turbio | 6 | M6.1 La luz (19) · M6.2 Refractómetros (19) · M6.3 Polarimetría (19) · M6.4 Opacidad y turbidez (18) · M6.5 Equipos y seguridad (18) · P6 | 93 (21 de cálculo) |

Expedientes de UD1 hechos: **E1** distancia a duchas/lavaojos (1.1), **E2** conductividad (5.3), **E3** signo del
giro de la fructosa (9.2). De UD2: **E1** (9.3, 15 m), **E2** (5.2, aislante < 10⁻⁸ S/m), **E8** (3.3, CNTP del
temario: 0 °C y 1 atm) y **E10** (3.3, corregir la densidad de un gas). Se marcan con ⚠ en el tema, el enunciado
y la ficha. De UD4: **E4** (2.3, factor de Van't Hoff), **E5** (1.1, descenso de Pvap) —ninguno con cálculo— y **E9** (4.1 y 5.2,
membranas del osmómetro / celofán). De UD5: **E1** (5.4, duchas a < 10 s), **E6** (2.1 y 3.4, erratas «µ·dv/dy» y
«η = v/ρ»: se enseña la forma correcta) y **E7** (2.4, Vogel: 3 parámetros y 3 puntos). De UD6: **E1** (5.4, radio de 10 m) y **E3** (3.1, fructosa −92,4° de la UD6; la UD1 da +13,5°/−66,5°). De UD3 no hay expedientes ⚠; solo el E11 (ácido salicílico: nada de cálculo con 5 kg, 8 % y 94 %). **E11:** ninguna pregunta de cálculo usa los números de los ejemplos del temario (metano, alúmina…).

## Estado (GDD §12)
- **F1 · Proyecto + mapa QC + Banco 1 (UD1, 100 preguntas): CONSTRUIDA y APROBADA por Daniel (6/12/2026).**
  35 conceptos, 9 minijuegos, 8 cifras de oro.
  Probado en pantalla (puerto 5177, partida de prueba): título,
  mapa, menú del Banco 1, práctica, ficha, minijuego y preguntas de M1.1 y el menú tras completarla.
- **F2 · Banco 2 (UD2, 104 preguntas, 23 de cálculo): CONSTRUIDA (6/12/2026).** Pendiente de que Daniel la pruebe;
  54 conceptos (`b2-…`), 9 minijuegos, 14 cifras de oro. Tests: 130 en verde. `npm run validar`: sin errores.
  **Sin navegador ni capturas** (modo ahorro): solo tests y validador. Único cambio de motor: glifo `Ω`.
- **F3A · Mecánica Medir + Banco 3 (UD3, 60 preguntas, 8 de cálculo): CONSTRUIDA (6/12/2026).** Pendiente de que Daniel la pruebe.
  Medir solo en modo `meseta` (curva de temperatura en vivo; M3.1 y M3.2): los modos cronómetro/alinear/igualar
  llegarán con la UD5 y la UD6 (`docs/cambios-motor.md`, punto 29). 30 conceptos (`b3-…`), 4 minijuegos, 10 cifras.
  Tests: 154 en verde. `npm run validar`: sin errores. Sin navegador ni capturas: **la escena Medir y el plano P-T
  no se han visto en pantalla** (la lógica está probada con tests; revisar al jugar M3.1 y M3.2).
- **6/12/2026 · Cambio de plan:** fin de la versión LITE. Daniel aprobó el plan de fases A–I (A Banco 4;
  B Medir cronómetro + Banco 5; C Medir alinear/igualar + Banco 6; D ampliar Bancos 1–3 a ≥4/≥2; E mapa con
  zonas y tiles propios; F historia L-1501; G minijuegos; H jefe ENAC, Auditoría, Fórmulas de Oro, Expedientes,
  créditos; I música y repaso). Cada fase: tests, validar, prueba en el 5177, ZIP, informe y parar.
- **Fase A · Banco 4 (UD4, 83 preguntas, 22 de cálculo): CONSTRUIDA (6/12/2026).** Ya con el mínimo nuevo
  (≥4 por subapartado, ≥2 por introducción; 21 apartados). 49 conceptos (`b4-…`, guía Bea), 8 minijuegos
  (`minijuegos/banco4.json`), 11 cifras. Expedientes ⚠ **E4** (Van't Hoff), **E5** (descenso de Pvap) sin
  cálculo y **E9** (membranas / celofán). Glifo nuevo `γ`. Tests: 187 en verde. Probado en el 5177: menú del
  Banco 4, Medir congelación (subenfriamiento), Trazar osmómetro (se corrigió el plano) y cálculo D-H.
- **Fase B · Medir cronómetro + Banco 5 (UD5, 93 preguntas, 22 de cálculo): CONSTRUIDA (6/12/2026).** Pendiente de
  que Daniel la pruebe. 25 apartados (≥4/≥2), 63 conceptos (`b5-…`, guía Víctor), 10 minijuegos (2 por misión),
  13 cifras. Medir `cronometro` en M5.3 (capilar ν = C·t y Höppler). Glifos `ν η θ τ`; arreglo de cabeceras sin
  normalizar. Tests: 225 en verde. Probado en el 5177: capilar y Höppler (demo y ronda), pregunta con τ, η/ν, menú B5.
- **Fase C · Medir alinear/igualar + Banco 6 (UD6, 93 preguntas, 21 de cálculo): CONSTRUIDA (6/12/2026).**
  Pendiente de que Daniel la pruebe. 25 apartados (≥4/≥2), 55 conceptos (`b6-…`, guía Nuria), 10 minijuegos,
  14 cifras. Medir `alinear` (Abbe, M6.2) e `igualar` (polarímetro, M6.3); tras cada lectura, una pregunta.
  Trigonometría en grados en el evaluador y la calculadora. Arreglo: signo «−» que no se veía en textos que cambian
  (analizador, calculadora, construir, meseta). Formazina 100 % = 400 NTU (temario; la real es 4000: ¿expediente?).
  Tests: 262 en verde. Probado en el 5177: alinear y igualar completos (fallos de Tubi, punto falso), calculadora con
  asen/sen, pregunta de Snell y E3, menú del Banco 6.
- **Fase D · Ampliar Bancos 1–3 a ≥4/≥2: CONSTRUIDA (6/12/2026).** Pendiente de que Daniel la pruebe. +59 preguntas
  (UD1 100→127, UD2 104→135, UD3 60→61; 9 de cálculo nuevas), añadidas al final: ningún id antiguo cambia
  (comprobado contra el ZIP anterior). Sin cambios de motor. Tests: 273 en verde. Probado en el 5177: preguntas
  nuevas de UD1, UD2 y UD3 (cálculo de densidad normalizada, explicaciones en 3 líneas).
- **Fase E · Mapa nuevo: CONSTRUIDA (7/12/2026).** Pendiente de que Daniel la pruebe. Recepción de Nexo QC + 6 salas,
  43 puestos (37 misiones + 6 atriles de pre-auditoría), 75 tiles propios, fachada en el título, música por sala.
  Motor: puntos 37–39. Tests: 270 en verde (los de menús de banco se cambiaron por los de puestos, puertas y
  alcance andando). Probado en el 5177: título, partida vieja reubicada, Ferrer, puerta B1, puesto M1.1 → práctica,
  puesto M1.2 cerrado, salas 3 y 6.
- **Fase F · Historia del L-1501: CONSTRUIDA (7/12/2026).** Pendiente de que Daniel la pruebe. Misterio «¿falla el lote
  o el laboratorio?»: 6 pistas (una por banco, tras M1.2, M2.2, M3.4, M4.2, M5.3 y M6.4) que dice el guía (`<guia>_pista`)
  y guarda la carpeta roja de la sala (`carpeta_bN`, cerrada hasta la misión); flags `pista_1…6`. Pizarra del caso en
  recepción (`qc_caso`, opciones por pista + Conclusión `caso_fin` → `flag:caso_resuelto`); Tubi y Montero reaccionan.
  Intros más largas (cada guía anuncia su parte). Generador `gen/historia.mjs`. Tiles nuevos `carpeta_lote` y
  `pizarra_caso`. Sin cambios de motor. Tests: 274 en verde. Probado en el 5177: pista de Ferrer, carpeta, pizarra
  con 8 opciones (cabe) y conclusión.
- **Fase G · Minijuegos: CONSTRUIDA (7/12/2026).** Pendiente de que Daniel la pruebe. 3 tipos nuevos en el motor
  (`clasificar`, `formula`, `intruso`; punto 40 de `docs/cambios-motor.md`, código en `scenes/minijuego-modos.ts`) y
  24 minijuegos nuevos (`gen/minijuegos_g.mjs`: 10 clasificar, 8 fórmula, 6 intruso), añadidos al final de cada
  `minijuegos/bancoN.json`: **todas las misiones M tienen 2 minijuegos** (74 en total). Tests: 280 en verde. Probado en
  el 5177: clasificar (demo, fallo con Tubi, acierto), fórmula (ficha en cualquier orden, señuelo, final) e intruso.
- **Fase H · Jefe ENAC, Auditoría, Fórmulas de Oro, Expedientes y créditos: CONSTRUIDA (7/12/2026).** Pendiente de
  que Daniel la pruebe. Puerta azul marino en la pared derecha de recepción (se abre con los 6 sellos) → `sala_enac`:
  Montero (se muda dentro con `flag:enac_intro`) y 6 atriles J1–J6 en orden (6 preguntas de su UD, barra
  «Desviación» 40/−10/+20, sin pistas); tras la J6, Montero ofrece la **J7 Inspección final** (examen 40/60 min, 70 %,
  premio `jefe_vencido`) → `montero_fin` con créditos / Auditoría final (AUD) / infinita (AUDI). Al final: archivo
  «LIBERADO», vitrina y cuadros con la acreditación, Tubi y Ferrer reaccionan. Auditoría final del menú con los 6 sellos
  (`config.auditoriaSi`). 41 Fórmulas de Oro (GDD §8, UD2–UD6; preguntas enlazadas por el campo `formula` y palabras
  clave) y 11 Expedientes E1–E11 (se abren con la misión donde se ven). Motor: puntos 41–45 de `docs/cambios-motor.md`.
  Generador `gen/final.mjs`. Tiles nuevos `puerta_enac`, `alfombra_enac`, `cuadro_enac`. Tests: 290 en verde. Probado
  en el 5177: puerta, Montero, fase J1 (derrota al 100 % y victoria), menú → Coleccionables, fórmulas, expediente,
  aviso de fórmula de 2 líneas, final y créditos.
- **Fase I · Música propia y pulido: CONSTRUIDA (7/12/2026).** Pendiente de que Daniel la pruebe. 14 temas chiptune
  originales en `config.musica` (generador `gen/musica.mjs`): uno por mapa (`recepcion`, `orden`, `satelite`,
  `sublimar`, `soluto`, `detergente`, `jarabe`, `auditoria`), `jefe` para las fases J1–J6 y versiones propias de
  `titulo`, `combate`, `solemne` (examen), `noche` y `victoria`. Motor: punto 46 de `docs/cambios-motor.md`.
  Pulido: al acabar una misión se avisa de los Expedientes que abre (punto 47) y los saludos al jugador usan
  `{o/a}` (Bienvenido/Bienvenida). Tests: 293 en verde. Probado en el 5177: cada mapa encuentra su tema, la música
  suena (jefe y recepción) y el aviso «⚠ Expedientes nuevos» al acabar la M2.3.
- **Plan A–I terminado.**
- **Expediente E12 · Formazina (7/12/2026, pedido por Daniel; no está en la tabla del GDD §7):** el temario (UD6 4.4)
  dice 400 NTU al 100 %; el juego enseña 400 para el examen y explica que el patrón madre real es de 4000 NTU.
  Llevan ⚠ la pregunta `UD6-4.4-003`, el objeto y la ficha de `b6-forma44` y la cifra `c6-form`. Se abre con la M6.4.

## Copias
- ZIP en `Documents\Vizka\Lote Retenido - copia AAAA-MM-DD HHMM.zip` (3 últimas).
