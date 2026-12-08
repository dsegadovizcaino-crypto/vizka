# ALMACÉN EN CRISIS — Documento de diseño del juego (GDD)

**Asignatura:** Almacenamiento y Distribución en el Laboratorio (módulo 1257, CESUR, ciclo de Operaciones de Laboratorio)
**Objetivo:** aprender las 5 unidades y aprobar el examen tipo test del **viernes 15/01/2027, 19:00–20:00**
**Marca:** **VIZKA** — juegos retro de aprendizaje (ver sección 2.1)
**Autor del diseño:** Daniel Segado Vizcaíno
**Destino:** este documento se le entrega a Claude Code junto con los 5 PDF de las unidades (UD01–UD05) para construir el juego.

---

## 0. Instrucciones para Claude Code (leer primero)

1. **Lee este documento entero y después los 5 PDF** (`1257_UD01.pdf` … `1257_UD05.pdf`). El documento dice *qué* enseñar y *cómo*; los PDF son la fuente de verdad del contenido. Si este documento y un PDF no coinciden, manda el PDF.
2. **Todo el arte, la música y los personajes deben ser originales**, generados en código o dibujados desde cero. El estilo de referencia es el de los RPG de 16 bits con vista desde arriba (era de las consolas portátiles de principios de los 2000). **Prohibido** usar sprites, mapas, sonidos, nombres o personajes de ningún juego existente.
3. **Separa motor y contenido.** El motor no puede llevar nada escrito a mano de esta asignatura. Todo el contenido (preguntas, misiones, diálogos, mapas, objetos) vive en archivos JSON dentro de `content/almacenamiento/`. Más adelante se crearán juegos de otras asignaturas solo cambiando esa carpeta.
4. **Construye por fases** (sección 11) y para al final de cada fase para que Daniel pruebe. No empieces la siguiente fase hasta que la anterior funcione.
5. **Las preguntas se escriben con palabras propias**, no copiando párrafos de los PDF. Los PDF son material de CESUR y no se incluyen dentro del juego.
6. Cada pregunta lleva su **unidad y apartado** (por ejemplo `UD1-3.1`), para poder medir qué domina Daniel y qué no.

---

## 1. Concepto

**Género:** RPG educativo de exploración desde arriba, con minijuegos y combates por turnos a base de preguntas.

**Premisa:** el jugador es un técnico o técnica de laboratorio recién contratado en **Laboratorios Nexo**, un complejo cuyo almacén es un desastre: productos incompatibles juntos, documentación perdida, armarios sin ventilación, inventario a mano… Dentro de **30 días** llega el **Inspector Valdés** a hacer la **auditoría ISO 17025**. Si el laboratorio no la pasa, lo cierran.

Cada zona del complejo es una unidad del temario. Para pasar a la siguiente hay que arreglar la zona actual y conseguir su **Sello de Conformidad**. Con los 5 sellos se abre la **Torre de Auditoría**, donde está el combate final.

**Principio de diseño (no negociable):**
> **Lo que haces en el juego ES el temario.** Ninguna acción es decorativa. Colocar un bote, sellar un albarán o elegir un envase es aplicar una regla del temario. Fallar tiene consecuencias dentro del juego y siempre va seguido de una explicación corta.

Y como el examen es **tipo test**, todas las mecánicas terminan en preguntas de cuatro opciones con el formato del examen.

---

## 2. Estilo visual y sonoro

| Elemento | Especificación |
|---|---|
| Vista | Desde arriba con ligera perspectiva 3/4 |
| Rejilla | Casillas de **16×16 px** |
| Resolución base | **240×160**, escalado entero (×3, ×4…) sin suavizado (`image-rendering: pixelated`) |
| Paleta | Colores suaves y saturados, contornos oscuros de 1 px en personajes y objetos, sombras simples de un tono |
| Movimiento | Casilla a casilla, con 4 direcciones. Cruceta o flechas + botón **A** (acción) y **B** (cancelar/menú). En móvil, cruceta y botones táctiles en pantalla |
| Diálogo | Caja abajo con borde de dos tonos; el texto aparece letra a letra y se adelanta con A. Retrato pequeño del personaje que habla |
| Interacción | Mirar hacia un objeto o persona y pulsar A |
| Bordes del mapa | Setos, vallas y muros del complejo marcan hasta dónde se puede andar |
| Combate | Pantalla aparte: el jugador abajo a la izquierda y el rival arriba a la derecha, barras de vida y menú de 4 opciones (las 4 respuestas) |
| Tipografía | Fuente pixel original de 8 px de alto, legible en móvil. Opción de texto grande |
| Música | Chiptune original generado con Web Audio: un tema para el hub, uno por zona, uno de combate y uno de victoria |
| Efectos | Bip al acertar, zumbido al fallar, alarma al provocar un accidente, fanfarria al conseguir un sello |

**Protagonista:** técnico/a de laboratorio original (se elige nombre y aspecto). Bata blanca, gafas de seguridad en la frente y una carpeta bajo el brazo.

**Compañero:** **Tubi**, un tubo de ensayo con patas que da pistas. Cuesta 1 moneda por pista y sirve para no atascarse.

### 2.1 Marca: VIZKA

**Vizka** es la marca de juegos retro de aprendizaje de Daniel Segado Vizcaíno (el nombre viene de *Vizcaíno*). *Almacén en Crisis* es el primer juego de la marca.

**Logo:**
- La palabra **VIZKA** en **letras pixeladas** (mayúsculas, fuente pixel original y gruesa, cada letra de unos 5×7 o 7×9 bloques).
- **V, I, Z y A en azul. La K en verde oscuro.**
- Contorno oscuro de 1 px alrededor de las letras para que se lea sobre cualquier fondo.

**Colores de marca:**

| Uso | Color | Hex |
|---|---|---|
| Azul Vizka (letras V, I, Z, A) | Azul | `#1F5FD6` |
| Azul claro (brillo de las letras) | Azul claro | `#4F8BEF` |
| Verde Vizka (letra K) | Verde oscuro | `#146B3A` |
| Verde claro (brillo de la K) | Verde | `#2E9E5B` |
| Contorno y texto | Casi negro | `#14141C` |
| Fondo claro | Crema | `#F4F1E8` |

*(Los hex son una propuesta; Daniel puede ajustarlos.)*

**Dónde aparece la marca en el juego:**
1. **Pantalla de arranque:** fondo negro y las letras V-I-Z-K-A que "caen" una a una como bloques. La K llega la última y hace un destello verde, con un sonido corto de 8 bits. Duración ≈2 s y se puede saltar con cualquier botón.
2. **Pantalla de título:** "VIZKA presenta" encima del título *Almacén en Crisis*.
3. **Créditos finales** y **favicon/icono de la app**: una **K verde pixelada** sobre fondo azul.
4. Los colores de la interfaz (bordes de las cajas de diálogo, botones) usan el azul y el verde Vizka.

**Archivos que Claude Code debe generar** en `/src/art/brand/`: el logo en código/píxeles a 1×, 4× y 8×, en versión para fondo claro y para fondo oscuro, y el icono "K" en 16, 32, 192 y 512 px para la PWA.

> ⚠️ **Pendiente de revisar antes de registrar la marca:** en itch.io ya existe un desarrollador indie llamado "VizKa" con juegos publicados. Comprobar en la **OEPM** y la **EUIPO** si alguien tiene registrada "Vizka" para videojuegos o software (clases 9, 28 y 41), y si están libres `vizka.com`, `vizka.es` y el @ en redes. Si hay conflicto, valorar una variante como **Vizka Learning** o **Vizka Edu**.

---

## 3. Sistemas del juego

### 3.1 Recursos
- **Matraces (vidas):** 5 por misión. Un accidente (incompatibilidad, derrame, sello equivocado…) quita 1. Con 0 aparece *GAME OVER — Incendio en el almacén* y se repite la misión. No se pierde el progreso de preguntas.
- **Presupuesto (monedas):** se gana acertando y se gasta en la **Tienda de EPI**: pistas de Tubi, vida extra, y "cosméticos" para el personaje (gafas, batas de colores).
- **Sellos de Conformidad:** 5, uno por zona. Se consiguen ganando a la *pre-auditoría* de cada zona.
- **Ficha del técnico:** pantalla de estadísticas con el % de dominio de cada apartado del temario, mostrado como "niveles de habilidad".

### 3.2 Tipos de interacción (reutilizables para cualquier asignatura)
1. **Colocar:** arrastrar objetos a su sitio (botes a baldas, áreas en un plano, señales en paredes).
2. **Inspeccionar:** recorrer una sala y señalar los fallos ("encuentra los N errores").
3. **Revisar documentos:** comparar 2–4 documentos y decidir con un sello (ACEPTAR / CUARENTENA / RECHAZAR).
4. **Fabricar:** combinar piezas (material + cierre + etiqueta) para resolver un encargo.
5. **Gestionar:** simulación por turnos/días con eventos (caducidades, alarmas, pedidos).
6. **Emparejar:** cartas de memoria (norma ↔ qué regula).
7. **Diálogo con pregunta:** un personaje pregunta en formato test.
8. **Combate:** combate por turnos contra el inspector; cada respuesta correcta es un ataque.

**Regla:** cada interacción de los tipos 1–6 genera al final **1–3 preguntas tipo test** sobre lo que se acaba de hacer, sacadas del banco de preguntas.

### 3.3 Consecuencias y explicación
Al fallar:
1. Feedback dentro del juego (explosión pixelada, alarma, el inspector apunta en su libreta…).
2. Pierdes 1 matraz.
3. **Caja de explicación (máximo 2 líneas):** por qué la correcta es correcta y por qué tu opción no lo es, con la referencia del apartado (`📖 UD2 · 3.1`).
4. La pregunta entra en la cola de repaso (3.4).

---

## 4. Motor de aprendizaje

### 4.1 Banco de preguntas
- **Objetivo: unas 400 preguntas**, repartidas según el peso real de cada unidad en los PDF:

| Unidad | Páginas | Peso | Preguntas |
|---|---|---|---|
| UD1 Instalaciones de almacenamiento | 65 | ~42 % | **160** |
| UD2 Clasificación de productos | 23 | ~13 % | **55** |
| UD3 Recepción y expedición | 28 | ~16 % | **65** |
| UD4 Almacenamiento de productos | 28 | ~16 % | **65** |
| UD5 Envasado y etiquetado | 23 | ~13 % | **55** |

- **Ningún apartado puede quedarse con menos de 4 preguntas.** Las tablas de cobertura de la sección 6 dicen cuántas hay que hacer por misión.
- **Prioridad máxima:** si Daniel aporta preguntas de autoevaluación del campus o de exámenes anteriores, se meten primero (marcadas `"origen": "campus"`) y se generan variantes de cada una.

**Formato de cada pregunta (`content/almacenamiento/preguntas.json`):**
```json
{
  "id": "UD1-3.1-004",
  "unidad": 1,
  "apartado": "3.1",
  "tema": "Tipos de salas según ubicación",
  "dificultad": 2,
  "enunciado": "Una sala de almacenamiento sin paredes exteriores, totalmente dentro del edificio, es una sala…",
  "opciones": ["Aneja", "Interior", "Separada", "Caliente"],
  "correcta": 1,
  "explicacion": "Interior = encerrada dentro del edificio sin paredes al exterior. La aneja tiene al menos una pared exterior y la separada es un edificio independiente.",
  "trampa": "confundir interior con aneja",
  "origen": "generada",
  "mision": "M1.3"
}
```

**Reglas de calidad de las preguntas:**
- Una sola respuesta correcta, sin ambigüedad.
- Los distractores salen de **confusiones reales**: cifras parecidas del temario (60/120 min, 2,5/10 L, 1,5/2,5 m), normas con nombre parecido (ADR/RID/IMDG), conceptos vecinos (FIFO/FEFO, interior/aneja, PELIGRO/ATENCIÓN).
- Mezcla de tipos: definición ("¿qué es…?"), dato ("¿cuántos…?"), caso práctico ("Un técnico recibe… ¿qué debe hacer?"), clasificación ("¿a qué grupo pertenece…?") y norma ("¿qué ITC regula…?").
- Dificultad 1 (reconocer), 2 (aplicar), 3 (caso práctico con trampa).
- Las posiciones de las opciones se barajan cada vez.

### 4.2 Repetición espaciada (sistema Leitner)
- 5 cajas. Pregunta nueva → caja 1. Acierto → sube una caja. Fallo → vuelve a la caja 1.
- Intervalos: caja 1 = mismo día / día siguiente, caja 2 = 2 días, caja 3 = 4 días, caja 4 = 7 días, caja 5 = 14 días.
- **Ajuste por examen:** a partir del 8 de enero los intervalos se acortan a la mitad para que todo pase al menos 2 veces antes del 15.

### 4.3 Modos de juego
| Modo | Qué es | Duración |
|---|---|---|
| **Historia** | Mapa, misiones y minijuegos | Libre |
| **Turno de noche** | Repaso diario: preguntas que tocan según Leitner + 5 nuevas. Ambientado en el almacén de noche con linterna | 10–15 min |
| **Pre-auditoría** | Combate contra el inspector al final de cada zona, solo con preguntas de esa unidad | ~10 min |
| **Auditoría final** | Simulacro del examen real: preguntas mezcladas de las 5 unidades en proporción a su peso, **60 minutos**, sin pistas ni explicaciones hasta terminar | 60 min |
| **Entrenamiento por apartado** | Elegir un apartado concreto (por ejemplo `UD2-3.1 Incompatibilidades`) y practicar solo ese | Libre |

> El número de preguntas de la Auditoría final debe ser **configurable** (`config.json → examen.numPreguntas`, por defecto 40) hasta que Daniel sepa cuántas tiene el examen real.

### 4.4 Ficha del técnico (estadísticas)
- % de acierto por unidad y por apartado (con las últimas 10 respuestas de cada uno).
- Colores: 🟥 <50 % · 🟧 50–69 % · 🟨 70–84 % · 🟩 ≥85 %.
- **"Puntos débiles":** los 5 apartados con peor nota, con un botón para entrenarlos.
- **Predicción de nota:** media ponderada por el peso de cada unidad.
- Racha de días seguidos jugando el Turno de noche.

### 4.5 Guardado
- Guardado automático en `localStorage` (envuelto en `try/catch`) después de cada acción.
- Botón para **exportar/importar la partida** como archivo, para poder pasar del ordenador al móvil.

---

## 5. Mundo y personajes

### 5.1 Mapa central: el complejo de Laboratorios Nexo
Patio central con caminos, setos y farolas, con 6 edificios alrededor:

```
            [ TORRE DE AUDITORÍA ]   (bloqueada: 5 sellos)
                      |
 [ZONA 2: Sala de    [PATIO]    [ZONA 3: Muelle
  Clasificación]       |         de Carga]
         \          [Tienda EPI]       /
 [ZONA 1: Almacén ——————+—————— ZONA 4: Oficina
  Principal]           |         de Stock]
              [ZONA 5: Taller de Envasado]
```
- Al principio solo está abierta la Zona 1. Cada sello abre la siguiente zona.
- Por el patio hay **carteles de seguridad** que se pueden leer: cada uno es una "píldora" del temario y, al leerlo, desbloquea preguntas extra.

### 5.2 Personajes
| Personaje | Rol | Aparece en |
|---|---|---|
| **Dra. Elena Ruiz** | Jefa del laboratorio y mentora; da las misiones principales | Todas las zonas |
| **Tubi** | Compañero, da pistas | Siempre |
| **Inspector Valdés** | Auditor ISO 17025, serio pero justo. Hace las pre-auditorías y el jefe final | Final de cada zona y Torre |
| **Don Aurelio** | Archivero veterano, obsesionado con las normas | Zona 1 (normativa, archivo) |
| **Marta** | Técnica de prevención (EPI, emergencias, PAS) | Zonas 1 y 5 |
| **Hugo** | Microbiólogo (agentes biológicos, muestras) | Zona 2 |
| **Rafa** | Transportista que siempre llega con prisas y papeles incompletos | Zona 3 |
| **Lucía** | Responsable de calidad (no conformidades, trazabilidad) | Zonas 3 y 4 |
| **Sergio** | Informático del laboratorio (Excel, WMS, ciberseguridad) | Zona 4 |
| **Carmen** | Jefa del taller de envasado | Zona 5 |

Todos los nombres y diseños son originales.

---

## 6. Niveles (cobertura completa del temario)

Cada nivel tiene: **mapa**, **misiones** (una por grupo de apartados), **mecánica**, **qué tiene que aprender** (datos que tienen que salir sí o sí en las preguntas) y **nº de preguntas**.

---

### NIVEL 1 — ZONA 1: «El Almacén Abandonado» (UD1 · Caracterización de las instalaciones de almacenamiento)

**Historia:** el laboratorio acaba de habilitar un almacén nuevo para productos químicos y microbiológicos, pero hay productos sin identificar, armarios sin ventilación, ninguna separación entre zonas, nadie controla quién entra y hay sustancias incompatibles mezcladas. La Dra. Ruiz te encarga dejarlo conforme a la normativa.

**Mapa:** nave grande y oscura con cajas tiradas. Según completas misiones se va iluminando y ordenando, así el progreso se ve.

#### M1.1 — «El Archivo de Don Aurelio» · Normativa (apartados 1, 1.1, 1.2, 1.3) · **22 preguntas**
**Mecánica:** cartas de memoria (emparejar) + diálogo con preguntas. Don Aurelio no te deja pasar hasta que ordenes su archivo.
**Qué tiene que aprender:**
- **RD 656/2017** = Reglamento de Almacenamiento de Productos Químicos (**APQ**) + sus **ITC**. Se aplica a sustancias y mezclas peligrosas según el **Reglamento CLP (CE 1272/2008)**: sólidos, líquidos o gases. Incluye laboratorios y comercios que no sean de pública concurrencia, y líquidos combustibles con punto de inflamación entre 60 y 100 °C en recipientes fijos.
- Se armoniza con **REACH (CE 1907/2006)** (registro, evaluación, autorización y restricción) y **CLP (CE 1272/2008)** (clasificación, etiquetado y envasado).
- Normativa que lo acompaña: RD 840/2015 (accidentes graves), RD 393/2007 (Norma Básica de Autoprotección), Ley 21/1992 de Industria, Ley 38/1999 de Ordenación de la Edificación + CTE, RD 2267/2004 (RSCIEI, seguridad contra incendios en establecimientos industriales).
- Transporte: **ADR** carretera · **RID** ferrocarril · **IMDG** marítimo · **IATA** aéreo.
- **Cartas de las ITC:** APQ-0 conceptos comunes · APQ-1 líquidos inflamables y combustibles en recipientes fijos · APQ-2 óxido de etileno · APQ-3 cloro · APQ-4 amoníaco anhidro · APQ-5 gases en recipientes a presión móviles · APQ-6 líquidos corrosivos en recipientes fijos · APQ-7 líquidos tóxicos en recipientes fijos · APQ-8 fertilizantes con nitrato amónico · APQ-9 peróxidos orgánicos y materias autorreactivas · APQ-10 productos peligrosos en recipientes móviles.
- **Los productos biológicos NO entran en el APQ**; van por normativa de bioseguridad.
- **Ley 31/1995 de Prevención de Riesgos Laborales (LPRL):** viene del art. 40.2 de la Constitución, de la Directiva 89/391/CEE y del Convenio 155 de la OIT. Principios: evitar riesgos, evaluar los que no se pueden evitar, combatirlos en su origen, adaptar el trabajo a la persona. Obliga a evaluación de riesgos, formación, plan de prevención, plan de emergencia y vigilancia de la salud. Ante riesgo grave e inminente, el trabajador puede parar sin represalias y los delegados pueden paralizar la actividad.
- **RD 374/2001:** exposición a agentes químicos en el trabajo.

#### M1.2 — «Ronda de Inspección» · Medidas de seguridad (2, 2.1, 2.2, 2.3) · **24 preguntas**
**Mecánica:** inspeccionar. Recorres el almacén y señalas 8 fallos escondidos: extintor tapado por cajas, señal de acceso deteriorada, inflamables en baldas altas, armario ignífugo sin ventilación, frigorífico doméstico con inflamables, un bocadillo en una mesa, trasvase hecho dentro del almacén, salida de emergencia obstruida. Después, minijuego de emergencias: llega un derrame y tienes que aplicar el **PAS** en orden.
**Qué tiene que aprender:**
- La evaluación de riesgos es obligatoria y se revisa cuando cambian las condiciones o hay incidentes. La **FDS** tiene que estar disponible, actualizada y conocida.
- Medidas preventivas: información, formación, ventilación general + localizada, **stock mínimo operativo**, separar por peligrosidad y nunca juntar incompatibles.
- Armarios para inflamables certificados **UNE-EN 14470-1**. Frigoríficos de seguridad aumentada o antideflagrantes (**los domésticos están prohibidos**).
- Prohibido comer, beber o fumar. Acceso restringido y señalizado. **Nunca manipular (trasvases, mezclas) en la zona de almacenamiento**. Nada de calor ni chispas cerca.
- Inflamables con **H222, H223, H224 o H225**: en general **máx. 50 L en el laboratorio** salvo armarios de seguridad **tipo 90**.
- **Ventilación** general (renueva aire y mantiene ligera depresión) + **extracción localizada** (vitrinas), que no se sustituyen entre sí.
- **Iluminación ≥500 lux** en laboratorio y **1000 lux** en tareas de alta exigencia visual. Luz estanca dentro de vitrinas y armarios.
- **PAS = Proteger, Avisar, Socorrer.**
- Mantenimiento: duchas y lavaojos **al menos 1 vez por semana**. Extintores: inspección visual regular, revisión técnica **anual** y prueba de presión **cada 5 años**. EPI en número suficiente y revisados.
- Registros obligatorios: listado de productos, historial de mantenimiento, protocolos normalizados, formación, gestión de residuos e informes de accidentes.

#### M1.3 — «Planos de Salas» · Tipología de salas (3, 3.1, 3.2, 3.3) · **30 preguntas**
**Mecánica:** colocar. Te dan un plano del edificio y una lista de productos y tienes que decidir **qué tipo de sala** (interior, aneja o separada) y **qué sala por peligrosidad** necesita cada uno. Después, minijuego "¿Dónde va?" con sustancias especiales.
**Qué tiene que aprender:**
- **Interior:** totalmente dentro del edificio, sin paredes exteriores; la más exigente. Resistencia al fuego **120 min con protección fija / 60 min sin ella**. Densidad **160–400 L/m²**. **2 puertas**, evacuación **≤30 m** (salvo salas <25 m² o con salida a <6 m).
- **Aneja:** dentro del edificio pero con **al menos una pared al exterior** (mejor ventilación y acceso de bomberos).
- **Separada:** **edificio independiente**. La más aislada, para lo más peligroso o grandes volúmenes.
- Armarios de seguridad dentro del laboratorio. Frigoríficos antideflagrantes o de seguridad aumentada. Tóxicos (T, T+) en armarios con llave → **ITC APQ-7**. Zona diferenciada de residuos.
- Salas según peligrosidad:
  - **Explosivos:** el nivel más alto; recintos separados, acceso muy restringido.
  - **Comburentes** (peróxidos, cloratos, nitratos): separados de inflamables, combustibles y tóxicos; nada de grasas ni orgánicos.
  - **Inflamables:** clases **A, B, C, D** según punto de inflamación y ebullición; armarios **RF-15 mínimo**, ventilación forzada, cierre automático; recipientes grandes abajo.
  - **Tóxicos:** bajo llave, ventilación independiente, registro de consumo.
  - **Corrosivos:** suelos estancos, cubetos, **nunca por encima de 1,5 m**; los fluoruros (atacan el vidrio) van en envase sintético o metálico.
  - **Pestilentes:** extracción forzada localizada.
  - **Requerimientos especiales:** fotosensibles en envase opaco o vidrio oscuro · peroxidables (éteres) con inhibidor y fecha de apertura · **metales alcalinos (Na, K) sumergidos en disolvente inerte** · **fósforo blanco bajo agua** · sensibles al agua: lugar seco y **no apagar con agua** · **mercurio >3 kg en recipiente metálico hermético**.
- Otras denominaciones:
  - **Zona caliente:** donde se manipula (calor, trasvases, mezclas), no se almacena; lavaojos a **<10 m**; ATEX si hay volátiles.
  - **Zona de residuos:** envases homologados y etiquetados; **cubeto ≥110 %** del mayor volumen; sin conexión al saneamiento; retirada por gestor autorizado (**Ley 7/2022**).
  - **Zona refrigerada:** frigoríficos antideflagrantes; **ATEX** si hay inflamables; nunca alimentos.

#### M1.4 — «Modo Obra» · Características de almacenes químicos y microbiológicos (4, 4.1, 4.2, 4.3) · **30 preguntas**
**Mecánica:** construir. Dispones de un presupuesto y eliges materiales, ventilación, iluminación, sectores de incendio y sensores. Cada elección incorrecta hace que el inspector lo marque en rojo al final. Después hay un **simulacro de incendio** que pone a prueba lo que construiste.
**Qué tiene que aprender:**
- Estructura: separar productos por naturaleza; instalación eléctrica **antiexplosiva** en zonas de riesgo; estanterías sujetas y dentro de su carga; suelo estable, resistente y antideslizante.
- Materiales resistentes. Fitosanitarios con materiales no combustibles (hormigón, metal). Armarios de corrosivos de plástico reforzado o acero inoxidable.
- Señalización: etiquetado **CLP**; botellas de gas con código de colores; bandas en el suelo; **10 km/h** de velocidad máxima en el recinto; zonas de carga y descarga marcadas. FDS disponibles.
- Ventilación natural o forzada; **si es forzada, alarma de fallo obligatoria**; sótanos con ventilación forzada.
- Accesos: solo personal autorizado; **prohibido almacenar en escaleras, pasillos, salas de descanso o baños**; vehículos que entran y salen **en marcha adelante**; toma de tierra si hay inflamables.
- Fuego: inflamables en **sector de incendio independiente**; separación de **≥10 m o pared EI-90** que sobresalga 1 m; armarios inflamables **UNE-EN 14470-1 tipo 90**; peróxidos orgánicos en armarios **REI 90**; contenedores modulares sin resistencia al fuego con franja libre de **5 m o muros REI 120**; clasificación A/B/C del RSCIEI; apilamientos según el **art. 21 de la ITC APQ-10**.
- Iluminación según **RD 486/1997** (se duplica con riesgo elevado); luminarias ATEX; **REBT ITC-BT-29**.
- Temperatura: almacenes interiores **17–27 °C** (14–25 °C en tareas de baja exigencia física). Frases **P410** (proteger de la luz solar), **P411**, **P412** (no exponer a >50 °C), **P413**.
- Humedad relativa **30–70 %**; **50–70 %** si hay riesgo de electricidad estática; **P402** = almacenar en lugar seco.
- Compatibilidad: inventario + **secciones 2, 7 y 10 de la FDS** + matrices de compatibilidad basadas en las frases H.

#### M1.5 — «El Plano del Flujo» · Distribución interna y áreas funcionales (5, 5.1–5.5) · **26 preguntas**
**Mecánica:** colocar + simulación. Colocas las 5 áreas en el plano y luego ves pasar un camión de productos por el flujo. Si el flujo se cruza o un producto se salta la cuarentena, se produce un "incidente".
**Qué tiene que aprender:**
- **Recepción y cuarentena:** todo entra, se verifica y se registra antes de liberarse. En cuarentena **no se usa ni se despacha**. Sin cruces con el almacenamiento definitivo. Las **devoluciones también pasan por cuarentena**. Puede ser física o por sistema de control.
- **Preparación y mezcla:** **el APQ excluye las unidades de proceso**, así que en un almacén químico **NO se mezcla ni se formula**. Sí se permite trasvase, etiquetado e inspección sin alterar el producto. En el microbiológico se permite fraccionar, reempaquetar o etiquetar muestras.
- **Almacenamiento temporal:** conservación provisional y segregada; "almacenamiento en tránsito".
- **Conservación:** muestras con procedimiento escrito y **muestras de retención** (por ejemplo, hasta 3 años tras distribuir el lote); residuos con cubetos y drenajes separados; productos terminados sin tocar el suelo y con rotación **PEPE** (Primero que Expira, Primero que se Entrega). La etiqueta lleva nombre, lote, vencimiento y condiciones.
- **Archivo y trazabilidad:** documentos aprobados, fechados y firmados; las correcciones dejan visible el original; control de versiones; registros en el momento y de forma indeleble. **Retención: ≥1 año tras la caducidad del lote o 3 años tras su distribución, lo que sea más largo.** Los datos críticos introducidos a mano los verifica **un segundo operador**.

#### M1.6 — «Reorganización Total» · Organización y seguridad en el almacén (6, 6.1–6.3) · **18 preguntas**
**Mecánica:** colocar estanterías con el sistema correcto + emergencia de derrame de ácido (paso a paso).
**Qué tiene que aprender:**
- Tabla de tipos de sustancia (explosivos, comburentes, inflamables, tóxicos/cancerígenos, corrosivos, nocivos/irritantes, pestilentes, peroxidables) con sus ejemplos y recomendaciones.
- **Sistema de islas** (zonas exclusivas por familia) ✔ · **estanterías intercaladas** con inertes ✔ · **sistema de península ✘ (desaconsejado)**.
- Cancerígenos en **doble recipiente**, bajo llave. **Peroxidables: máx. 6 meses abiertos, o 1 año cerrados si no tienen inhibidor.**
- Armarios de inflamables: **máx. 500 L**, **no más de 3 por laboratorio** salvo que haya **30 m** entre grupos. Corrosivos en armarios no metálicos.
- **Nunca** dejar productos en el suelo, en campanas o en pasillos. Lo pesado abajo; **líquidos nunca por encima de los ojos**.
- Inventario con nombre, **nº CAS**, peligrosidad, fechas y responsable. Bandejas de contención secundaria.
- EPI: guantes, gafas, protección respiratoria y ropa. Salpicadura → agua abundante y quitar la ropa.
- Encendedores piezoeléctricos; toma de tierra en trasvases. Extintores de CO₂, polvo o agua pulverizada; mantas ignífugas; señalización según **RD 485/1997**. Plan de emergencia escrito y simulacros.

#### M1.7 — «El Catálogo de Armarios» · Medios y sistemas de almacenamiento (7, 7.1, 7.2) · **10 preguntas**
**Mecánica:** tienda + fabricar. Recibes 6 encargos y tienes que comprar el armario correcto para cada uno.
**Qué tiene que aprender:**
- En estanterías, envases de **≤0,5 L**; los mayores, abajo. Bandejas de retención y cubetos.
- **Vitrinas de gases: norma UNE-EN 14175**; no meter la cabeza; **no son almacén ni desagüe**.
- Tipos de armario: ignífugo **tipo 90** (inflamables; cierre automático, cubeto) · ventilado · de seguridad con cerradura · para botellas de gases a presión · fitosanitarios · **polietileno** (corrosivos no inflamables, sin metal). *(La tabla de armarios del PDF sale desordenada al extraer el texto: Claude Code debe comprobar en el PDF qué característica va con cada tipo, por ejemplo a cuál corresponde la cifra de 220 L.)*
- Requisitos: ignífugos según **UNE-EN 14470-1 / EN 1363-1**; no obstruir salidas; toma de tierra en zona ATEX. Vitrinas: mantenimiento diario, semanal y semestral del usuario + **revisión técnica anual**. Control de acceso con tarjeta, PIN o biometría.

#### 🏆 Pre-auditoría 1 — «El Inspector visita las instalaciones»
Combate contra el Inspector Valdés con **15 preguntas de la UD1**. Se gana con **≥70 %** y se consigue el **Sello de Instalaciones**.

---

### NIVEL 2 — ZONA 2: «La Sala de Clasificación» (UD2 · Clasificación de productos para almacenamiento)

**Historia:** el laboratorio está ampliando microbiología y toxicología. Hay ácidos junto a bases, inflamables al lado de oxidantes y muestras biológicas sin criterio de bioseguridad. Hay que reorganizar todo.

**Mapa:** sala con estanterías de colores, una cámara fría con puerta de bioseguridad al fondo y una cinta transportadora de muestras.

#### M2.1 — «Sistemas de Orden» · Clasificación de agentes químicos (1, 1.1, 1.2, 1.3) · **16 preguntas**
**Mecánica:** "Tetris de estanterías": caen botes con su etiqueta de color y hay que llevarlos a la balda correcta. Después, minijuego para descifrar códigos alfanuméricos.
**Qué tiene que aprender:**
- Criterios: **alfabético** (fácil para personal nuevo), **por familias químicas** (seguridad), **por uso**. Modificadores: **frecuencia de uso** y **estabilidad** (termolábiles lejos del calor, fotosensibles en armarios opacos). Lo habitual son los **sistemas híbridos**.
- **Código de colores de la UD2:** 🔴 **rojo** inflamables y combustibles · 🔵 **azul** riesgo para la salud (tóxicos, carcinógenos, mutágenos), en campana y armario con llave · 🟡 **amarillo** oxidantes y peróxidos, separados de inflamables · ⚪ **blanco** corrosivos (ácidos y bases separados incluso dentro del blanco) · 🟢 **verde** bajo riesgo (sales comunes). Varios peligros → franjas combinadas (por ejemplo, rojo-azul).
- Identificación: código alfanumérico (por ejemplo `AC15-B3` = Ácido, estantería 15, posición B3), pictogramas SGA/GHS, barras/QR que llevan a la FDS, fichas de identificación rápida, señalización de áreas, validación periódica.

#### M2.2 — «Niveles de Peligro» · Clasificación por peligrosidad (2, 2.1, 2.2, 2.3) · **18 preguntas**
**Mecánica:** gestionar. Cada armario tiene un **medidor de capacidad**; si lo llenas por encima del límite de su categoría, salta la alarma. Después, vestuario de EPI: elegir el equipo correcto para cada producto.
**Qué tiene que aprender:**
- **GHS: categoría 1 = el MAYOR peligro** (cuanto más alto el número, menos peligro). Peligros físicos y para la salud (incluido STOT). La **sección 2 de la FDS** da la clase, la categoría y las frases H y P. Las mezclas pueden heredar la categoría 1.
- **Cantidades máximas (RAPQ):** inflamables cat. 1 → **10 L** por armario; cat. 2–3 → **50 L**; sólidos inflamables → **25 kg** por armario; tóxicos agudos cat. 1 → gramos o decenas de gramos; corrosivos → **2,5 L por envase y 10 L por armario**. Los laboratorios de enseñanza tienen límites más estrictos.
- Normas específicas: toxicidad por inhalación cat. 1 → equipo de respiración autónoma; ventilación **≥6 renovaciones/hora**; campanas para CMR a **>0,5 m/s**; detectores de gas al **25 % del LEL**; derrames de corrosivos → neutralizar antes de limpiar; formación CMR **anual**; hepatotóxicos → analíticas **semestrales**.

#### M2.3 — «El Laboratorio de Reacciones» · Incompatibilidades químicas (3, 3.1) · **10 preguntas**
**Mecánica:** colocar con consecuencias. Puzle de estantería: si pones dos incompatibles juntos, se ve la reacción animada (humo, calor, gas tóxico) y te explica qué ha pasado.
**Qué tiene que aprender:**
- **Ácido–base** (por ejemplo nítrico + NaOH): reacción exotérmica → armarios distintos.
- **Oxidantes** (H₂O₂, permanganato) lejos de **reductores y orgánicos** (incluso papel).
- **Inflamables** lejos de **comburentes** y fuentes de ignición.
- **Halogenados** (cloroformo) + metales o bases fuertes → **fosgeno**; se guardan en **vidrio o acero inoxidable**.
- **Cianuros + ácidos → ácido cianhídrico (HCN)**. **Sulfuros + ácidos → H₂S**. Metales pesados (Hg, Pb) separados.
- La temperatura y la humedad **aceleran** las incompatibilidades.

#### M2.4 — «La Cámara de Bioseguridad» · Agentes biológicos y muestras (3.2, 3.3) · **11 preguntas**
**Mecánica:** colocar. Hugo te pasa viales y tienes que meterlos en la nevera o cámara correcta (4 °C, −20 °C, −70 °C, −196 °C) y en el nivel de bioseguridad correcto. Después, en la cinta transportadora de muestras, hay que asignar el código correcto a cada muestra.
**Qué tiene que aprender:**
- **Grupo 1:** no causa enfermedad en personas sanas (algunas *E. coli*, *S. cerevisiae*); refrigeración 2–8 °C.
- **Grupo 2:** riesgo moderado (*S. aureus*, hepatitis B); nevera con alarma, bioseguridad nivel 2.
- **Grupo 3:** enfermedad grave (*M. tuberculosis*, hepatitis C); bioseguridad nivel 3, acceso con identificación.
- **Grupo 4:** máximo riesgo (Ébola, Marburg); bioseguridad nivel 4, presión negativa, **HEPA**, doble pared, **−70 °C o nitrógeno líquido**.
- Virus separados de bacterias. Bacterias: **4 °C** a corto plazo, **−20 °C** a largo plazo. Virus: **−70 °C** o liofilizados. Cultivos celulares: **N₂ líquido (−196 °C)**.
- Muestras: sangre total **2–8 °C**; suero o plasma **−20 °C**; orina refrigerada y analizada en **4 h** (o con conservante); agua para microbiología **2–8 °C y <24 h**; residuos de pesticidas **−18 °C**; carne según el análisis (refrigerar, congelar o fijar en formol).
- Código de muestra **`23-05-AG-001-R4`** = año 2023 · mayo · agua · nº 001 · refrigerada a 4 °C. Disolventes separados de muestras acuosas; radiactivas con blindaje.

#### 🏆 Pre-auditoría 2 — **12 preguntas de la UD2** → **Sello de Clasificación**

---

### NIVEL 3 — ZONA 3: «El Muelle de Carga» (UD3 · Recepción y expedición de productos)

**Historia:** laboratorio fisicoquímico que da servicio a la industria alimentaria. Llegan **15–20 envíos al día** y salen **unos 30 lotes**. Hay discrepancias entre pedidos y recepciones, falta documentación y se prepara una **auditoría ISO 17025**.

**Mapa:** muelle con dos puertas de camión (entrada y salida), una mesa de revisión, una jaula de cuarentena con valla amarilla y una oficina con archivadores.

#### M3.1 — «Control de Llegadas» · Operaciones y comprobaciones generales (1, 1.1, 1.2, 1.3) · **16 preguntas**
**Mecánica:** revisar documentos al estilo control de aduanas. Llega Rafa con un camión y en la mesa aparecen: **orden de compra**, **albarán**, **las cajas físicas** (que puedes inspeccionar: humedad, golpes, conteo) y **la etiqueta del producto**. Pones el sello **ACEPTAR / CUARENTENA / RECHAZAR** y clasificas la no conformidad como **crítica, mayor o menor**. Hay 8 camiones, cada vez más difíciles.
**Qué tiene que aprender:**
- Protocolo: preparar antes de que llegue (zona de descarga + orden de compra) → inspección visual de bultos (humedad, roturas, deformaciones) → **conteo contra el albarán** → conformidad del etiquetado (caducidad, lote, composición, advertencias) → registro (**fecha, hora, responsable, incidencias, acciones correctoras**) y código único de lote.
- Verificación: **triangulación pedido–albarán–producto físico**; verificación cualitativa; criterios de conformidad (tolerancias). No conformidades: **críticas, mayores o menores**. Lo no conforme se **segrega en cuarentena**. Los registros sirven para evaluar a los proveedores.
- Seguridad: EPI adecuado, ventilación y **kit de neutralización** (por ejemplo, bicarbonato para ácidos).

#### M3.2 — «La Oficina de Papeles» · Documentación de entrada (2, 2.1, 2.2, 2.3) · **17 preguntas**
**Mecánica:** colocar + puzle de FDS. Una FDS con las 16 secciones desordenadas: arrastrar cada contenido a su sección. Después, rellenar un registro de entrada con datos de una caja (detectar el campo que falta).
**Qué tiene que aprender:**
- **Albarán** (cantidades, referencias, lotes, caducidad, transporte) · **Certificado de Análisis (CdA)** (resultados analíticos del lote) · **ficha técnica** (uso, compatibilidades) · documentación de conformidad (declaraciones, registros, importación si es de fuera de la UE). Archivo con copias de seguridad.
- **FDS: 16 secciones.** Las clave: **2** clasificación/identificación de peligros · **4** primeros auxilios · **7** manipulación y almacenamiento · **8** controles de exposición/EPI · **10** estabilidad y reactividad. Hay que comprobar la fecha de revisión. **Que no haya pictograma no significa que no haya riesgo.** Copias digitales + en papel.
- **Registro de entrada:** código interno (por ejemplo `CR-FAC-001`), lote del fabricante, caducidad, cantidad, estado del embalaje, **temperatura de recepción**, responsable. Los sistemas digitales generan alertas de caducidad. Verificación cruzada registro ↔ documentos.

#### M3.3 — «Preparar el Envío» · Documentación de salida (3, 3.1, 3.2, 3.3) · **16 preguntas**
**Mecánica:** fabricar. Para cada pedido montas el paquete en 3 capas (**primario → secundario → relleno**), eliges protección especial y adjuntas los documentos. Rafa no se lo lleva hasta que el jefe firma la autorización final.
**Qué tiene que aprender:**
- Documentos de salida: **albarán de entrega** (destinatario, productos, cantidades, coincidir con el pedido) · **CdA del lote exacto que sale** · **carta de porte** (origen, destino, carga) + documentos aduaneros y certificados de origen si el envío es internacional. ERP con **supervisión humana** (lo mejor son los sistemas híbridos).
- Embalaje: **primario** (en contacto con el producto, compatible) · **secundario** (cartón ondulado, plástico rígido o madera) · **relleno** (plástico de burbujas, virutas de papel, espumas).
- Especiales: **inflamables → envase homologado con marcado UN** · corrosivos → embalaje resistente + etiqueta de peligro · tóxicos → **hermético con doble protección** · termosensibles → aislante o refrigeración · **higroscópicos → barrera de vapor + desecante** · fotosensibles → opaco.
- **Verificación final:** revisión documental (firmas, CdA del lote) + correspondencia ítem a ítem + etiquetado y marcado de bultos + **lista de comprobación** + **autorización por personal competente**.

#### M3.4 — «El Escáner» · Sistemas de codificación (4, 4.1, 4.2, 4.3) · **16 preguntas**
**Mecánica:** minijuego del escáner. Llegan productos con distintos códigos y eliges el lector o tecnología adecuada. También detectas códigos mal formados (duplicados, demasiado largos o sin zona de silencio).
**Qué tiene que aprender:**
- **Alfanuméricos:** las primeras letras indican la categoría; lo óptimo son **6–8 caracteres**, **siempre en mayúsculas**, jerárquicos (por ejemplo `CR-FAC-001`). Validar formato y que no se repitan. Al cambiar de sistema, mantener **los dos en paralelo** durante la transición.
- **Barras:** **EAN-13** (13 dígitos: país + empresa + producto + **dígito de control**), el más extendido · **Code 128** (alfanumérico completo, alta densidad, uso interno). Impresora térmica de **≥300 DPI**. **Zona de silencio ≥3 mm** a cada lado. No pegar en zonas curvas.
- **QR:** hasta **4.296** caracteres alfanuméricos; se lee con el móvil. **DataMatrix:** hasta **2.335**, para productos pequeños.
- **RFID:** por ondas de radio, **sin visión directa**; tags **pasivos** (se activan con el lector) y **activos** (con batería, varios metros); **lectura múltiple simultánea** y datos modificables. Inversión inicial mayor, pero compensa con mucho volumen.
- Lo habitual son los sistemas híbridos: barras para el día a día, QR para información ampliada y RFID para seguimiento en tiempo real.

#### 🏆 Pre-auditoría 3 — **12 preguntas de la UD3** → **Sello de Logística**

---

### NIVEL 4 — ZONA 4: «La Oficina de Stock» (UD4 · Almacenamiento de productos en laboratorio)

**Historia:** laboratorio de análisis clínicos ampliado. Hay incompatibles juntos, no hay señalización, la temperatura no está controlada y el inventario manual está obsoleto.

**Mapa:** almacén con pasillos señalizados en el suelo, termohigrómetros en las paredes, un tablón de señales y una oficina con un ordenador retro.

> ⚠️ **ATENCIÓN — Contradicción en el temario.** La UD4 usa un **código de colores distinto** del de la UD2 y además lo cambia dentro de la propia unidad:
> - **UD2 (apdo. 1.2):** rojo inflamables · azul salud/tóxicos · amarillo oxidantes · blanco corrosivos · verde bajo riesgo.
> - **UD4 (apdo. 1.1):** rojo inflamables · **amarillo corrosivos y tóxicos** · **azul condiciones especiales** (fotosensibles, enzimas, refrigeración) · verde bajo riesgo.
> - **UD4 (apdo. 3.2, zonas):** rojo inflamables · amarillo oxidantes · azul tóxicos · verde inertes.
>
> El juego enseña **cada versión dentro de su unidad** y las preguntas indican el contexto ("según el sistema cromático de la UD4…"). Hay una misión secundaria (sección 7) que le recuerda a Daniel **preguntar al profesor cuál vale en el examen**.

#### M4.1 — «Pintar el Almacén» · Código de colores para almacenamiento (1, 1.1, 1.2, 1.3) · **15 preguntas**
**Mecánica:** colocar. Pintas bandas en baldas y suelo y colocas paneles a la altura correcta (hay una regla en pantalla que marca los metros). Después colocas botes por altura.
**Qué tiene que aprender:**
- Sistema cromático de la UD4: rojo inflamables (etanol, acetona, tolueno) · amarillo corrosivos y tóxicos · azul condiciones especiales/refrigeración · verde bajo riesgo (tampones, sales).
- Bandas en baldas de **≥5 cm de ancho a 1,20–1,80 m** de altura · marcado del suelo con **epoxi de 7–10 cm** · paneles informativos a **1,50 m**. Los problemas típicos son falta de mantenimiento e interpretación inconsistente.
- Ácidos y bases fuertes separados por barrera o **≥3 m**. **Volátiles y termolábiles en baldas inferiores** (temperatura más estable y menos energía si caen). **Zona de acceso inmediato: 0,8–1,5 m**. **La extracción manda sobre el color**: lo que emite vapores va junto a los puntos de extracción.

#### M4.2 — «El Panel de Clima» · Condiciones de almacenamiento (2, 2.1, 2.2, 2.3) · **14 preguntas**
**Mecánica:** gestionar. Panel con termostato, humidificador y ventilación por zonas. Durante 7 "días" saltan eventos (ola de calor, avería de ventilación…) y tienes que mantenerlo todo en rango.
**Qué tiene que aprender:**
- Temperatura **15–25 °C**, sin oscilaciones de **>5 °C**. El calor degrada y volatiliza; el frío cristaliza o separa fases.
- **Humedad relativa 45–65 %**. Demasiada: sales higroscópicas, corrosión, etiquetas dañadas. Demasiado poca: electricidad estática.
- **≥6 renovaciones de aire/hora** con filtrado. Termohigrómetros calibrados con registro y alarma.
- Ubicación: fotosensibles en armario cerrado o con filtro UV (fotólisis) · **separar por pH** (los neutros hacen de zona de transición) · vapores más densos que el aire → se acumulan abajo · los de alta rotación a altura ergonómica · **oxidantes + combustibles = el escenario más peligroso**.
- "Lugar fresco y seco" = **15–25 °C y HR ≤65 %**. Registrar cambios de color, sedimentos o separación de fases.

#### M4.3 — «Señales y Caducidades» · Señalización (3, 3.1, 3.2, 3.3) · **14 preguntas**
**Mecánica:** colocar + inspeccionar. Pones cada señal en su sitio (forma, color y altura). Después, ronda de caducidades: etiquetar cada producto con el color según lo que le queda.
**Qué tiene que aprender:**
- **Peligro:** triángulo, fondo amarillo y borde negro, a **1,5–2,5 m**. **Prohibición:** círculo rojo con barra sobre fondo blanco. **Obligación:** círculo azul con pictograma blanco (EPI). **Evacuación:** rectángulo verde con pictograma blanco.
- Zonas: rojas inflamables · amarillas oxidantes · azules tóxicos · verdes inertes (versión 3.2). Estanterías con coordenadas **letras = filas, números = columnas**; rótulos con letra de **≥15 mm**. Etiqueta con nombre, **número CAS** y pictogramas; QR para FDS.
- **Semáforo de caducidad:** 🟢 >6 meses · 🟡 1–6 meses · 🟠 <1 mes · 🔴 caducado (retirar). **Cuarentena:** etiqueta **fondo amarillo y texto negro**. Signos de deterioro: color, precipitados, separación de fases, sellado roto. El producto obsoleto lleva etiqueta roja y va a la zona de residuos.

#### M4.4 — «Recuento» · Inventario (4, 4.1, 4.2, 4.3) · **12 preguntas**
**Mecánica:** gestionar (simulación de 10 días de stock). Llegan pedidos y salen productos; hay que mantener el stock entre mínimo y máximo, usar primero lo que entró antes (**FIFO**) y cuadrar el inventario.
**Qué tiene que aprender:**
- **Inventario permanente** (en tiempo real, para mucha actividad) vs **periódico** (recuentos mensuales, trimestrales o semestrales, para poca rotación o productos de alto valor). Recuento por zonas, **doble recuento**.
- **Trazabilidad ascendente** (entradas: proveedor, fecha, lote, cantidad, caducidad) y **descendente** (salidas: destino, uso, responsable, código de proyecto).
- **Stock mínimo** (consumo, plazo del proveedor, margen de seguridad) y **máximo** (para evitar caducidades y capital parado). Alertas. **FIFO = First In, First Out.**

#### M4.5 — «El Ordenador de Sergio» · Aplicaciones informáticas (5, 5.1, 5.2, 5.3) · **10 preguntas**
**Mecánica:** minijuego de hoja de cálculo retro (elegir la función correcta para cada problema) + "defender el servidor" (escenarios de ciberseguridad).
**Qué tiene que aprender:**
- Excel: **fórmulas condicionales** (alertas de stock), **tablas dinámicas** (consumos), **validación de datos**, **macros VBA**, **BUSCARV / ÍNDICE-COINCIDIR**, **formato condicional**, **listas desplegables**, referencias absolutas y relativas.
- **WMS = SGA (Sistema de Gestión de Almacenes):** trazabilidad, barras y RFID, ubicación automática por frecuencia de uso, integración con ERP, documentación para auditorías.
- Seguridad informática: **autenticación multifactor**, perfiles de usuario, copias **diarias** (datos) y **semanales** (configuración) en lugares separados, pruebas de recuperación, cifrado **AES-256**, registros de auditoría, probar actualizaciones antes de pasarlas a producción.

#### 🏆 Pre-auditoría 4 — **12 preguntas de la UD4** → **Sello de Gestión**

---

### NIVEL 5 — ZONA 5: «El Taller de Envasado» (UD5 · Envasado y etiquetado de productos químicos)

**Historia:** la empresa ha desarrollado un **principio activo muy sensible a la humedad y a la luz** que hay que enviar a laboratorios de otros países. Algunos envases de plástico han dado problemas de permeabilidad.

**Mapa:** taller con mesa de fabricación, autoclave, estufa de calor seco, lavadero, impresora de etiquetas y vestuario de EPI.

#### M5.1 — «El Banco de Materiales» · Materiales de embalaje (1, 1.1, 1.2, 1.3) · **14 preguntas**
**Mecánica:** fabricar + ensayo. Pruebas materiales contra productos en la "cámara de ensayos" y ves el resultado (A/B/C/D). Para la misión principal tienes que elegir el material para el principio activo.
**Qué tiene que aprender:**
- **Vidrio borosilicato:** resiste ácidos, bases y disolventes; transparente; frágil y pesado.
- **HDPE:** bien con **bases fuertes y ácidos diluidos**, débil frente a algunos disolventes. **PP:** aguanta más temperatura. **PET:** transparente y resistente, ideal para pH neutro.
- **Acero inoxidable** farmacéutico (corrosión) · **aluminio anodizado** (barrera contra la **luz y el oxígeno**, bueno para fotosensibles).
- Vidrio y metal = impermeables; **plásticos = permeables** en distinto grado.
- Selección: riesgo → seguridad → coste-beneficio (no solo el precio) → **no depender de un solo proveedor**.
- **Tabla de compatibilidad: A excelente · B con precauciones · C uso restringido · D prohibido.** Degradación: **fisuramiento por estrés** (plásticos rígidos + alcoholes), hinchamiento, degradación oxidativa, hidrólisis. **Migración bidireccional**. **Ácidos fuertes + metales → hidrógeno (riesgo de explosión).**

#### M5.2 — «Cierres y Tapones» · Tipos de envases (2, 2.1, 2.2, 2.3) · **14 preguntas**
**Mecánica:** fabricar. Encargos tipo "vial estéril que se pinche con jeringa", "retinoide que no se oxide", "dosis exactas" → eliges envase + cierre + adhesivo/junta.
**Qué tiene que aprender:**
- Primario: borosilicato (corrosivos/fotosensibles) vs **HDPE** (golpes, productos alcalinos). Volúmenes: **viales monodosis de 1–5 ml**, envases medios de **50–250 ml**, contenedores de **>500 ml**. **Airless** (pistón, sin oxígeno, por ejemplo retinoides). **Bifásicos** (separan componentes). Geometría: cilíndricos (higiene), cónicos (vaciado), base ancha (no vuelcan).
- Cierres: rosca **DIN18** (frascos de precisión) / **DIN28** (más volumen), junta de polietileno expandido · bombas dosificadoras · airless · cuentagotas · **tapón de aluminio con septum** (viales estériles, jeringa) · a prueba de niños · precinto de garantía. Ensayos de fugas (líquido coloreado, vacío). **Par de apertura 15–45 N·cm**.
- Adhesivos: **epoxi** (permanente, resistente químicamente) · **poliuretano** (flexible, dilataciones) · **silicona** (elástica, ácidos y bases) · **acrílicos** (alcoholes y disolventes polares) · **caucho sintético** (hidrocarburos/apolares) · **cianoacrilato** (rápido, pero falla con humedad o álcalis). Juntas **Viton** (temperaturas extremas) y arandelas **PTFE** (resistencia universal).

#### M5.3 — «Lavadero y Autoclave» · Limpieza y reutilización (3, 3.1, 3.2, 3.3) · **13 preguntas**
**Mecánica:** gestionar + minijuego de ritmo. Ordenar los pasos de limpieza. Después, programar el autoclave o la estufa (temperatura y tiempo) para cada material y validar con indicadores.
**Qué tiene que aprender:**
- Limpieza: identificar el residuo (orgánico → disolvente apolar como hexano o tolueno; inorgánico → ácidos o bases). **Secuencia: pre-enjuague → lavado principal con detergente → enjuague intermedio → descontaminación (si hace falta) → enjuague final con agua destilada/desionizada.** Detergentes **alcalinos** (grasa, proteína) · **ácidos** (minerales, óxidos) · biocidas.
- Esterilización: **autoclave (calor húmedo) a 121 °C durante 15–20 min** (borosilicato, plásticos termorresistentes) · **calor seco a 160–180 °C durante 1–2 h** (lo que no tolera humedad, metal) · química con **óxido de etileno** o **peróxido de hidrógeno vaporizado** (termosensibles). Indicadores biológicos: ***B. stearothermophilus*** (calor húmedo) / ***B. subtilis*** (calor seco), más indicadores químicos que cambian de color.
- Variables: sensores **PT-100** con tolerancia de **±2 °C**; el tiempo se cuenta **desde que toda la carga alcanza la temperatura**; **valor F** = letalidad acumulada; presión ligada a la temperatura (**vapor saturado**); registro cada **30 s**.

#### M5.4 — «La Imprenta de Etiquetas» · Sistemas de etiquetado (4, 4.1, 4.2, 4.3) · **14 preguntas**
**Mecánica:** fabricar. Montas la etiqueta del principio activo arrastrando pictogramas, frases H/P y palabra de advertencia. Después pasas por el vestuario y te equipas (mascarilla, filtro, gafas, guantes) antes de entrar a la sala de llenado.
**Qué tiene que aprender:**
- **9 pictogramas GHS:** bomba explosiva, llama, cilindro de gas (físicos) · calavera (toxicidad aguda), exclamación (irritante), silueta humana (crónicos, carcinógenos) · árbol y pez (medio ambiente).
- **Frases H:** **H2xx físicos** (H225 líquido y vapores muy inflamables) · **H3xx salud** (H314 quemaduras graves) · **H4xx medio ambiente**. **Frases P:** **P2xx prevención · P3xx respuesta · P4xx almacenamiento · P5xx eliminación**; solo las más relevantes.
- **«PELIGRO»** = lo más grave · **«ATENCIÓN»** = lo menos grave. Si hay varios peligros, **solo se pone la palabra del más grave**.
- Almacenamiento y caducidad: **2–8 °C** reactivos biológicos · **−20 °C** enzimas liofilizadas · **15–25 °C** la mayoría de reactivos analíticos. Fechas: fabricación, caducidad, **apertura** y vida tras abrir. **FEFO = First Expired, First Out** (lo que caduca antes, sale antes). Códigos 2D con enlace a FDS y CdA.
- Seguridad: **FFP2** polvos/aerosoles no tóxicos · **FFP3** tóxicos o sensibilizantes · filtros **A** vapores orgánicos · **B** gases inorgánicos · **E** dióxido de azufre. Gafas con protección lateral (rutina) vs **pantalla facial** (ácidos o bases concentrados). **VLA-ED**. Ventilación de **6–10 volúmenes/hora** y **presión negativa**. Guantes: **nitrilo** (hidrocarburos alifáticos, cetonas) · **neopreno** (ácidos y bases diluidos) · **butilo** (ésteres); cambiarlos cada **2–4 h** con exposición continua.

#### 🏆 Pre-auditoría 5 — **12 preguntas de la UD5** → **Sello de Envasado**

---

### JEFE FINAL — «La Torre de Auditoría» (UD1–UD5)

Se abre con los 5 sellos. El Inspector Valdés hace la auditoría ISO 17025 en **3 fases**:

| Fase | Contenido | Mecánica |
|---|---|---|
| 1. Revisión documental | UD3 + UD1 (archivo y trazabilidad) | Combate: 10 preguntas |
| 2. Inspección de instalaciones | UD1 + UD2 + UD4 | Inspección rápida contrarreloj (encontrar 10 fallos en 90 s) + 10 preguntas |
| 3. Interrogatorio final | Todas, mezcladas por peso | **Modo examen**: 60 min, sin pistas |

Victoria → certificado ISO 17025, créditos y desbloqueo del **Modo Auditoría infinita** (simulacros aleatorios).

---

## 7. Misiones secundarias

| Misión | Qué hace | Por qué |
|---|---|---|
| **«Expedientes Contradictorios»** | Don Aurelio guarda una carpeta con **datos que no cuadran entre unidades**: código de colores (UD2 vs UD4), temperatura de almacén (UD1 17–27 °C vs UD4 15–25 °C), humedad (UD1 30–70 % vs UD4 45–65 %), renovaciones de aire (UD2/UD4 6/h vs UD5 6–10/h), armarios de inflamables (RF-15 en UD1 3.2 vs tipo 90 en UD1 2.1/4.2), rotación (FIFO en UD4, FEFO en UD5, PEPE en UD1) | Daniel debe **preguntarle al profesor** cuál vale en el examen. El juego lo recuerda hasta que Daniel la marque como resuelta |
| **«Cifras de Oro»** | Coleccionable: cada número clave del temario es una "moneda de oro" que se gana al acertarlo 3 veces seguidas | Los test preguntan muchas cifras |
| **«Carteles del Patio»** | Leer todos los carteles del mapa central | Píldoras de repaso pasivo |
| **«Racha del Turno de Noche»** | Recompensas a los 3, 7, 14 y 30 días seguidos | Crear el hábito diario |

---

## 8. Plan de estudio con el juego (del 5 de diciembre al 15 de enero)

> El examen de esta asignatura es el **15/01/2027 a las 19:00**. Ese mismo día hay otros 5 exámenes, así que esta asignatura tiene que llegar repasada sin agobios.

| Semana | Fechas | Construir (Claude Code) | Jugar / estudiar |
|---|---|---|---|
| 1 | 5–11 dic | Fases 1 y 2 (motor + Nivel 1) | Nivel 1 (la UD más grande) + Turno de noche diario |
| 2 | 12–18 dic | Fases 3 y 4 (Niveles 2 y 3) | Niveles 2 y 3 + Turno de noche |
| 3 | 19–25 dic | Fase 5 (Niveles 4, 5 y jefe final) | Niveles 4 y 5 + Turno de noche |
| 4 | 26 dic–1 ene | — | **Solo** Turno de noche (15 min/día) + 1 pre-auditoría al día de la UD más floja |
| 5 | 2–8 ene | — | Turno de noche + **Auditoría final completa** 2 veces + entrenar apartados en rojo |
| 6 | 9–14 ene | — | Turno de noche (intervalos acortados) + **2 Auditorías finales** + repasar "Cifras de Oro" |
| — | 15 ene | — | Por la mañana: Turno de noche ligero (10 min). Nada nuevo |

**Meta para ir al examen:** **≥80 %** en dos Auditorías finales seguidas y ningún apartado en rojo.

---

## 9. Arquitectura técnica (para Claude Code)

- **Tecnología:** **Phaser 4 (última versión estable) + TypeScript + Vite**. Usar la API de Phaser 4, no ejemplos antiguos de Phaser 3. Se compila a una web estática que funciona sin conexión (**PWA**) en ordenador y móvil.
- **Estructura de carpetas:**
```
/src
  /engine        ← motor genérico (NO contiene nada de la asignatura)
    scenes/      Boot, Title, Overworld, Dialogue, Quiz, Battle, Minigame*, Stats, Shop
    systems/     srs.ts (Leitner), save.ts, stats.ts, audio.ts (chiptune Web Audio), input.ts
    minigames/   Place.ts, Inspect.ts, DocCheck.ts, Craft.ts, Manage.ts, Match.ts
  /art           ← generadores de sprites y tiles en código (pixel art original)
/content
  /almacenamiento
    config.json      nombre asignatura, fecha examen, nº preguntas examen, pesos por UD
    preguntas.json   banco de preguntas (formato de 4.1)
    niveles.json     zonas, misiones, apartados que cubre cada misión
    dialogos.json    textos de todos los personajes
    mapas/           mapas en formato Tiled JSON o arrays propios
    minijuegos/      datos de cada minijuego (qué productos, qué errores, qué documentos)
/tests           tests del SRS, guardado y validación del banco de preguntas
```
- **Validador de contenido** (`npm run validar`): comprueba que cada pregunta tiene 4 opciones, una correcta y explicación, que no hay IDs repetidos, que **cada apartado del índice de cada UD tiene ≥4 preguntas**, y que el reparto por unidad cumple la tabla de 4.1. Si algo falla, avisa.
- **Registro de eventos** (para medir después): cada respuesta se guarda con `{fecha, idPregunta, acierto, tiempoMs, modo}`. Botón para **exportar CSV**.
- **Accesibilidad:** texto grande opcional, modo alto contraste, sin límite de tiempo fuera del modo examen, todo jugable con teclado y con pantalla táctil.
- **Rendimiento:** debe ir fluido en un móvil Android de gama media.

---

## 10. Pensado para venderlo después

0. **Marca Vizka.** Todos los juegos salen con la misma pantalla de arranque, los mismos colores y el mismo estilo de interfaz, para que se reconozcan como "un juego de Vizka".
1. **Motor ≠ contenido.** Hacer el juego de otra asignatura = nueva carpeta `content/<asignatura>/` + sprites del entorno. Las 8 mecánicas de 3.2 sirven para casi cualquier temario técnico.
2. **Proceso de contenido repetible:** PDF de la unidad → índice de apartados → extraer datos clave por apartado (como en la sección 6) → generar preguntas con IA → **revisión humana** → validador. Documentar este proceso en `docs/pipeline-contenido.md`.
3. **Datos = argumento de venta.** El CSV de eventos permite enseñar horas de estudio, curva de aciertos y nota predicha frente a nota real. Si 5–10 compañeros lo usan en enero, se puede comparar con quienes no lo usaron.
4. **Futuro panel del profesor** (no ahora): % de dominio de la clase por apartado, alumnos inactivos y apartados más fallados.
5. **Legal:** el temario es de CESUR → **no incluir sus PDF ni copiar sus textos** en el juego; preguntas con palabras propias; repositorio privado. Si hay datos de alumnos, cumplir el RGPD. El **motor es propiedad de Daniel y se comercializa bajo la marca Vizka**.
6. **Nada de terceros:** ni sprites, ni música, ni fuentes con licencia dudosa. Todo original o con licencia libre comprobada (MIT, CC0) y anotada en `CREDITS.md`.

---

## 11. Fases de construcción (Claude Code)

| Fase | Entregable | Criterio para darla por terminada |
|---|---|---|
| **1. Motor base** | Pantalla de arranque con el logo VIZKA, pantalla de título, mapa central caminable, diálogos, escena de pregunta tipo test, SRS Leitner, guardado, Ficha del técnico, Turno de noche | Se puede andar, hablar con la Dra. Ruiz, responder 10 preguntas de prueba y ver las estadísticas. Tests del SRS en verde |
| **2. Nivel 1 completo** | Zona 1 con M1.1–M1.7 + pre-auditoría + **160 preguntas UD1** | El validador confirma la cobertura de todos los apartados de la UD1. Daniel juega el nivel entero sin bloqueos |
| **3. Nivel 2** | Zona 2 + 55 preguntas UD2 | Ídem |
| **4. Nivel 3** | Zona 3 + 65 preguntas UD3 | Ídem |
| **5. Niveles 4, 5 y jefe final** | Zonas 4 y 5 + Torre + 120 preguntas + Auditoría final + misiones secundarias | Simulacro de 60 min funcionando; nota predicha visible |
| **6. Pulido** | Música, efectos, PWA instalable, exportar/importar partida, exportar CSV | Instalable en el móvil y jugable sin conexión |

**Prioridad si falta tiempo:** banco de preguntas + Turno de noche + Auditoría final **>** minijuegos **>** gráficos y música. Un juego feo con buenas preguntas aprueba; uno bonito sin preguntas, no.

---

## 12. Cosas que Daniel tiene que aportar

- [ ] Preguntas de autoevaluación o tests del campus de esta asignatura (si las hay).
- [ ] Cuántas preguntas tiene el examen real y si restan los fallos (para configurar la Auditoría final).
- [ ] Respuesta del profesor sobre los datos contradictorios (misión «Expedientes Contradictorios»).
- [ ] Probar cada fase y decir qué se entiende mal o qué aburre.
