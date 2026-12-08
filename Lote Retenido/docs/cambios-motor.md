# Mejoras del motor (Cartucho 02 y Cartucho 03)

Apuntadas para llevarlas al Cartucho 01 (*Almacén en Crisis*) si Daniel quiere. Allí no se ha tocado nada.

1. **Mecánicas nuevas genéricas** (`src/engine/mecanicas.ts`, `mecanica-limites.ts`, `scenes/Mecanica.ts`,
   tipos `Mec*` en `tipos.ts`): calcular, construir, ajustar, valorar y trazar. Un concepto con `mecanica`
   se juega en la escena Mecanica en vez de la práctica de objetos (`Practica.ts`, 1 línea).
2. **Evaluador de expresiones** propio (sin `eval`): + − × ÷ ^, paréntesis, notación E, log/ln/raíz/exp.
3. **Fuente**: subíndices y superíndices (₀–₉, ⁰–⁹, ⁺, ⁻) y símbolos ⇌ Δ µ π α β λ Λ κ ρ σ Å ≈ ≡ ± × ÷ √ ▲ ~. Un test comprueba que todo carácter del contenido existe en la fuente.
   `normalizar()` (`texto.ts`) ya no los convierte en números normales.
4. **Arranque**: muestra `config.cartucho` («Cartucho 02») bajo el logo si existe.
5. **Validador**: comprueba las mecánicas y los campos nuevos de las preguntas (`tipo`, `formula`).
6. **Tiles industriales** en `src/art/tiles.ts` (hormigón, rejilla, tuberías de colores, depósitos,
   chimenea, columna, reactor, válvula, consola, grúa, contenedor, muros de planta).
7. **Tipos**: `ConfigAsignatura.cartucho?`, `Pregunta.tipo?`, `error_tipico?`, `formula?`, `Concepto.mecanica?`.
8. Puerto de desarrollo 5174 (el 5173 es del Cartucho 01) y partida de prueba en el 5176.
9. **Laboratorio de práctica** (`scenes/Laboratorio.ts`, modo `laboratorio` en `Mecanica`/`Practica`).
10. **Opción «Examen sin calculadora»** (`systems/opciones.ts`, `Opciones.ts`, `Mecanica.ts`).
11. **Nota predicha con «Faltan datos»** (`systems/stats.ts`, `Ficha.ts`): umbral de preguntas distintas.
12. **Carteles con `alternativa`** (`scenes/Mundo.ts`): diálogo distinto si se cumple una condición.
13. **`config.cobertura`** (`tipos.ts`, `validacion.ts`): mínimos de preguntas por apartado configurables.
14. **Tiles de laboratorio** (`tiles.ts`: suelo, tabla periódica de suelo sin letras, balanza, cámara de gas,
    vitrina, panel, mesa, fragua) e **iconos** `atomo` y `elemento` (`iconos.ts`).
15. **Campo `calculo` en las preguntas** (`tipos.ts`: `{datos, expr, valores?}`) y `revisarCalculo()` +
    `numeroDeOpcion()` en `validacion.ts`: recalcula la respuesta de cada pregunta de cálculo y avisa si un
    distractor da el mismo valor (`tests/calculos.test.ts`).
16. **Construir**: si la fórmula `de` no cabe en letra grande, se pinta en letra normal; el validador
    comprueba que `de` cabe (≤38).
17. **Fuente**: glifos δ, ₙ, ₊ y n pequeña.
18. **Tiles de orgánica** (`suelo_org`, `cartel_org`, `arena`, `cartel_arena`, `pizarra`, `modelo_bolas`,
    `espectrometro`, `gradilla`) e **iconos** `molecula` y `tubo`.
19. **Jefe con barra de temperatura** (`Mision.jefe`, `jefe.ts`, `scenes/Pregunta.ts`): acierto enfría, fallo calienta, fuga térmica = repetir fase; `calculos` reparte preguntas de cálculo.
20. **Calculadora del juego en las preguntas** (`ui/calculadora.ts`, tecla B en preguntas de cálculo del jefe).
21. **Créditos** (`scenes/Creditos.ts`, `config.creditos`, acción de diálogo `creditos`) y **Auditoría final en el menú B** (`MenuPausa.ts`).

## Cartucho 03 · Lote Retenido (copia del motor del Cartucho 02)
22. **Opciones de diálogo condicionales** (`tipos.ts`: `eleccion.opciones[].si`; `scenes/Dialogo.ts` filtra con `cumple`).
    Permite menús que muestran solo la siguiente misión, las hechas o la pre-auditoría.
23. **Acción de diálogo `dialogo:ID`** (`scenes/Mundo.ts`, `validacion.ts`): encadena un diálogo/menú con otro.
24. **Validador**: comprueba que existen los destinos de `dialogo:`, `mision:` y `practica:`, y las condiciones `si` de las opciones.
25. **Fuente**: glifo `⚠` (marca de Expediente Contradictorio).
26. Puerto de desarrollo 5175 (pruebas 5177); clave de guardado `vizka:fisicoquimica:partida`; el validador pide 3 preguntas
    por subapartado y 1 por introducción (`config.cobertura`).
27. **Arreglo: ancho de las fichas** (`practicar.ts`: `fichaAncho` 36 → 32). La caja de la ficha de la práctica solo da
    para 32 letras por línea (a 6 px por letra); con 34–36 el texto se salía del marco (visto en pantalla).
    **Ojo:** el Cartucho 02 (y el 01) tienen el mismo límite de 36: si sus fichas tienen líneas de 33–36 letras, se cortan.
28. **Fuente**: glifo `Ω` (ohmio, para kΩ y Ω·m del Banco 2). Es lo único que se tocó del motor en la F2; el resto es contenido.
    (`∝`, `χ`, `η` y `τ` siguen sin existir: se escribe con palabras.)

## Cartucho 03 · F3A
29. **Mecánica Medir, modo `meseta`** (GDD §4.2). Genérica, sin una palabra de fisicoquímica. Es la mecánica Valorar
    (tiempo real) generalizada: una curva de temperatura que va hacia la temperatura de la meseta (`Tm`), puede
    pasarse (subenfriamiento o sobrecalentamiento), rebota y se queda plana unos segundos. Se pulsa A cuando empieza
    la meseta y luego se lee su temperatura. Cambios:
    - `tipos.ts`: `MecMedir` (`tipo: 'medir'`, `modo: 'meseta'`, 4 mensajes de Tubi y rondas `{situacion, T0, Tm, pendiente, sub, duracion}`).
    - `mecanicas.ts`: `tiemposMeseta`, `curvaMeseta`, `estadoMeseta` y `lecturasMeseta` (funciones puras, con tests).
    - `validacion.ts`: rama `medir` (signo de la pendiente, meseta ≥ 1,5 s, ronda ≤ 14 s, ≥ 3 lecturas distintas, textos de Tubi).
    - `scenes/Mecanica.ts`: método `medir()` (gráfica en vivo, A, lista de lecturas, demo automática).
    **Solo está el modo `meseta`.** Los otros tres (cronómetro, alinear, igualar) llegarán con la UD5 y la UD6, o se
    resolverán con Colocar/Trazar si salen caros (el GDD lo permite). El campo `modo` ya los distingue.
    Trazar (ya existente) se usó para el diagrama P-T con símbolos `bloque` y corrientes `electrica` (sin flechas).

## Cartucho 03 · Fase A (Banco 4)
30. **Fuente**: glifo `γ` (coeficiente de actividad, `src/art/fuente-datos.ts`). Es lo único que se tocó del motor
    en la Fase A; el resto es contenido. Aviso para Trazar: un `bloque` mide 36 px de ancho, así que su texto
    debe tener ≤ 6 letras (p. ej. «Membr.»), y los nodos deben quedar entre y ≈ 25 y 90 (la pregunta ocupa y ≥ 95).

## Cartucho 03 · Fase B (Banco 5)
31. **Mecánica Medir, modo `cronometro`** (GDD §4.2). Genérica: algo baja por un tubo con dos marcas; A en la marca 1
    arranca el cronómetro, A en la marca 2 lo para, y luego se elige el resultado de `constante × tiempo`.
    - `tipos.ts`: `MecMedir = MecMedirMeseta | MecMedirCrono` (`modo: 'cronometro'`, `unidad`, `decimales`, `formula`,
      3 mensajes de Tubi y rondas `{situacion, nombreConstante, constante, unidadConstante, t}`).
    - `mecanicas.ts`: `CRONO`, `MARCAS`, `duracionCrono`, `nivelCrono`, `pasoMarca`, `estadoCrono`, `relojCrono` y
      `resultadosCrono` (funciones puras, 5 tests). El reloj muestra el tiempo «real» de la ronda (`t`), no el de pantalla.
    - `validacion.ts`: rama `medir`/`cronometro` (textos de Tubi, fórmula, situación en 2 líneas, constante y t > 0,
      línea de la constante ≤ 22 letras, ≥ 3 resultados distintos).
    - `scenes/Mecanica.ts`: método `medirCrono()` (tubo, marcas 1 y 2, cronómetro, lista de resultados, demo automática).
32. **Fuente**: glifos `ν`, `η`, `θ` y `τ` (viscosidad cinemática y dinámica, ángulo de contacto, esfuerzo cortante).
    Siguen sin existir `ε ω φ ∝ ℓ` y la `μ` griega (se usa `µ`, U+00B5).
33. **Arreglo: cabeceras sin normalizar** (`Mecanica.ts`, `Practica.ts`, `Minijuego.ts`). El `setText` de la cabecera
    no pasaba por `normalizar()`, así que las letras sin glifo desaparecían («Höppler» salía «Hppler»; visto en pantalla).
    Ahora salen como en el resto de textos («Hoppler»). **Ojo:** el Cartucho 02 tiene el mismo fallo.

## Cartucho 03 · Fase C (Banco 6)
34. **Mecánica Medir, modos `alinear` e `igualar`** (GDD §4.2). Genéricos: tras una lectura bien hecha sale el valor
    y una pregunta sobre él (2–4 opciones, la primera es la buena; se barajan).
    - `alinear` (refractómetro): campo circular con borde claro/oscuro y franja de color. ↑↓ quita la franja,
      ←→ lleva el borde a la cruz (mantener = rápido), A lee. Rondas `{situacion, valor, franja, borde, pregunta,
      opciones, porque}`; Tubi avisa si queda franja o el borde no está en la cruz (±1 px).
    - `igualar` (polarímetro): dos semicampos con brillo sin²(Δ ± 8°). ←→ gira el analizador (0,5°; mantener = 2°),
      A cuando están igual de oscuros (±0,5°). A 90° hay un «punto falso» igual pero claro, con su aviso.
    - `tipos.ts`: `MecMedirAlinear`, `MecMedirIgualar`, `PreguntaLectura`. `mecanicas.ts`: `ALINEAR`, `estadoAlinear`,
      `IGUALAR`, `brillosIgualar`, `estadoIgualar`, `girarAnalizador`, `formatearConSigno`, `opcionesLectura` (con tests).
    - `validacion.ts`: rama `medir`/`alinear|igualar` (textos, rangos de franja/borde/ángulos, lectura en una línea).
    - `scenes/Mecanica.ts`: `medirAlinear()`, `medirIgualar()`, `campo()` y `preguntaLectura()`, con demo automática.
35. **Trigonometría en grados**: el evaluador acepta `sen/sin, cos, tan, asen/asin, acos, atan` (grados). La
    calculadora tiene una 6.ª fila `sen asen cos tan atan`; sus teclas y medidas (`TECLAS`, `FUNCION_CALC`, `REJILLA`)
    están ahora en `ui/calculadora.ts` y las comparten la escena y la calculadora.
36. **Arreglo: textos dinámicos sin normalizar** (`Mecanica.ts`). Igual que el punto 33: el `setText` del analizador,
    la pantalla de la calculadora, la línea de Construir y la T de la meseta no pasaban por `normalizar()`, y el signo
    «−» (U+2212, sin glifo) desaparecía («−20,0°» salía «20,0°»; visto en pantalla). **Ojo:** el Cartucho 02 tiene el
    mismo fallo en su calculadora.

## Cartucho 03 · Fase E (mapa nuevo)
37. **Red de seguridad al cargar el mapa** (`scenes/Mundo.ts`). Si la partida guardada cae en una casilla sólida,
    fuera del mapa o en un mapa que ya no existe, el jugador aparece en el `inicio` del mapa. Hacía falta porque la
    sala única `lab_qc` pasó a ser la recepción (mismo id, otra distribución). Visto en pantalla con una partida de prueba.
38. **Fondo del título configurable** (`scenes/Titulo.ts`, `tipos.ts`, `validacion.ts`): `config.fondoTitulo` = 3 filas
    de 15 nombres de tile. Si no está, se dibujan las casas del Cartucho 01 como antes. El validador avisa de tiles que no existen.
39. **Tiles propios del Cartucho 03** en `src/art/tiles-lote.ts` (75: 8 suelos, 6 puertas de banco, recepción,
    24 puestos con su equipo, objetos de sala, cosas de pared y la fachada del título). `tiles.ts` los añade **al final**
    de `NOMBRES_TILES` y a `SOLIDOS` (se pisan solo los suelos, la alfombra y la acera).

## Cartucho 03 · Fase F (historia del L-1501)
- Sin cambios de motor: todo va con carteles, `alternativa`, `flag:` y opciones con `si`. Solo arte: tiles
  `carpeta_lote` y `pizarra_caso` en `src/art/tiles-lote.ts` (77 tiles propios).

## Cartucho 03 · Fase G (minijuegos)
40. **Tres tipos de minijuego nuevos** (`tipos.ts`, `minijuegos.ts`, `scenes/minijuego-modos.ts`, `scenes/Minijuego.ts`,
    `validacion.ts`). Siguen el mismo bucle (presentación → el personaje lo hace una vez → juegas tú → el fallo no
    castiga: Tubi explica y repites):
    - `clasificar`: 2–3 cubetas (`grupos`) y 4–8 tarjetas (`items: {texto, grupo, porque}`); ←→ lleva la tarjeta y A la suelta.
    - `formula`: 3–5 fórmulas (`{nombre, plantilla "ΔT = _ · _", huecos, senuelos, porque}`); cada ficha va al primer
      hueco libre que la pide, así que da igual poner antes la `t` que la `C` de `C · t`. Se dibuja a doble tamaño si cabe.
    - `intruso`: 3–5 rondas de 4 tarjetas; al acertar, el personaje explica el `porque` (fase nueva `explica`).
    Los modos nuevos viven aparte (`minijuego-modos.ts`, interfaz `Modo` + `Anfitrion`); memoria, ordenar y elegir no
    cambian. Límites nuevos en `MINIJUEGO_LIMITES` y comprobaciones en el validador (cubetas vacías, huecos ≠ fichas,
    señuelo que también es respuesta, ronda sin 4 tarjetas distintas…). Lógica pura con tests: `huecoDeFicha`,
    `fichasFormula`, `trozosPlantilla`.

## Cartucho 03 · Fase H (jefe ENAC, Auditoría final, Fórmulas de Oro, Expedientes y créditos)
41. **Textos del jefe configurables** (`scenes/Pregunta.ts`). El combate del R-101 se reutiliza tal cual; sus textos
    salen de `config.textos` y, si faltan, quedan los del Cartucho 02: `jefeBarra` ('T'), `jefeDerrota` ('FUGA TÉRMICA',
    se pinta a escala 2: máx. ~19 caracteres), `jefeDerrotaSub`, `jefeVictoria`, `jefeFinal` ('Temperatura final') y
    `jefeSinPistas`. Con jefe, el contador «1/6» de la cabecera se aparta a la izquierda para que quepa el rótulo de la barra.
42. **`ParametrosJefe.sinPistas`** (`tipos.ts`, `Pregunta.ts`): la fase del jefe no permite la pista de Tubi (como el examen).
43. **Condición de la «Auditoría final» del menú** (`MenuPausa.ts`, `tipos.ts`, `validacion.ts`): `config.auditoriaSi`
    (por defecto `flag:sello_5`, lo del Cartucho 02). El menú elige ahora por el nombre de la opción, no por su posición.
44. **Fórmulas de Oro** (`tipos.ts` `FormulaOro`, `minijuegos.ts`, `partida.ts`, `scenes/Cifras.ts`, `validacion.ts`):
    `content/…/formulas.json` = `{formulas: [{id, unidad, formula (≤22), texto (≤13), preguntas}]}`. Se ganan como las
    cifras (3 aciertos seguidos, `formulasNuevas`, marca `oro-f:id`). `registrarRespuesta` devuelve ahora `OroNuevo[]`
    (`{titulo, valor}`), y el aviso de Pregunta usa dos líneas si no cabe en una. La escena `Cifras` sirve para los dos
    tipos (`tipo: 'cifras' | 'formulas'`); recuerda tipo y vuelta al volver de un repaso.
45. **Expedientes y Coleccionables** (escenas nuevas `Expedientes.ts` y `Coleccionables.ts`, `escenas.ts`, `main.ts`):
    `content/…/expedientes.json` = `{expedientes: [{id, titulo (≤26), temario, juego (≤3 líneas de 36 cada uno), si}]}`.
    Se abren al cumplir `si`; en su ficha, A marca «preguntado al profesor» (`exp-ok:id`). Si la asignatura tiene fórmulas
    o expedientes, la opción «Cifras de Oro» del menú pasa a ser «Coleccionables» (submenú con los tres).

## Cartucho 03 · Fase I (música propia y pulido)
46. **Música de la asignatura** (`systems/musica.ts`, `contenido.ts`, `tipos.ts`, `validacion.ts`, `Pregunta.ts`):
    `config.musica` = temas con el mismo formato que `TEMAS`; se suman a los del motor y, si se llaman igual, los
    sustituyen solo en ese cartucho (`temasActivos`, `buscarTema`). Pregunta pide `jefe` en las fases del jefe; si no
    existe, suena `combate` (tabla `ALTERNATIVA`). `erroresTema` comprueba compases de 8 corcheas, un acorde por
    compás, bajo y batería de 8 letras y bpm; lo usa el validador. `contenidoOpcional()` da el contenido sin lanzar error.
47. **Aviso de expedientes nuevos** (`Pregunta.ts`): al superar una misión, la pantalla final dice qué Expedientes
    se acaban de abrir («⚠ Expedientes nuevos: E8, E10, E11»).

