# REACCIÓN EN CADENA — Documento de diseño del juego (GDD)

**Marca:** **VIZKA** — juegos retro de aprendizaje · **Cartucho 02**
**Asignatura:** Química Aplicada (módulo 1249, CESUR, ciclo de Operaciones de Laboratorio)
**Objetivo:** aprender las 5 unidades y aprobar el examen tipo test del **viernes 15/01/2027, 16:00–17:00** (es el **primer examen del día**)
**Autor del diseño:** Daniel Segado Vizcaíno
**Destino:** este documento se le entrega a **un chat nuevo de Claude Code** junto con los 5 PDF del temario (`1249_UD01.pdf` … `1249_UD05.pdf`).
**Juego anterior de la marca:** *Almacén en Crisis* (Cartucho 01), ya terminado en `Documents\Vizka\Almacen en Crisis`. Este juego **reutiliza su motor**.

---

## 0. Instrucciones para Claude Code (leer primero)

Este documento es autosuficiente: explica todo desde el principio, aunque no hayas visto el juego anterior.

1. **Lee este documento entero y después los 5 PDF.** Este documento dice *qué* enseñar y *cómo*; los PDF son la fuente de verdad del contenido. Si este documento y un PDF no coinciden, manda el PDF, **salvo en los casos de la sección 7 (Expedientes Contradictorios)**, donde se explica qué hacer.
2. **No empieces de cero: reutiliza el motor de *Almacén en Crisis*.** Está en `C:\Users\Usuario\Documents\Vizka\Almacen en Crisis`. Crea el proyecto nuevo en `C:\Users\Usuario\Documents\Vizka\Reaccion en Cadena` copiando de allí el motor (`src/engine`, `src/art`, `scripts`, `tests`, configuración de Vite/TypeScript/PWA) **pero no su contenido** (`content/almacenamiento`). Lee primero su `CLAUDE.md` y su `LEEME.md` para entender cómo está hecho. **No modifiques nada dentro de la carpeta de *Almacén en Crisis*.**
3. **Todo el arte, la música y los personajes deben ser originales**, generados en código o dibujados desde cero. Estilo de referencia: RPG de 16 bits con vista desde arriba (consolas portátiles de principios de los 2000). **Prohibido** usar sprites, mapas, sonidos, nombres o personajes de cualquier juego existente.
4. **Motor ≠ contenido.** El motor no lleva nada escrito a mano de esta asignatura. Todo el contenido vive en JSON dentro de `content/quimica/`. Las mecánicas nuevas que hagan falta (sección 3.2) se añaden **al motor, de forma genérica**, para que sirvan a futuros juegos.
5. **Construye por fases** (sección 11) y para al final de cada fase para que Daniel pruebe. No empieces la siguiente hasta que te lo diga.
6. **Las preguntas se escriben con palabras propias**, nunca copiando párrafos de los PDF. Los PDF son material de CESUR y **no se meten dentro del proyecto**: están aparte, en `Documents\Vizka\PDF temario\1249 Quimica Aplicada\`.
7. Cada pregunta lleva su **unidad y apartado** (por ejemplo `UD4-1.3`) para medir qué domina Daniel.
8. **Reglas aprendidas del Cartucho 01 (obligatorias):**
   - **Nunca cargues, modifiques ni borres la partida guardada de Daniel** sin preguntarle. Para probar, usa una partida de prueba aparte.
   - **Haz un ZIP de copia de seguridad** (sin `node_modules` ni `dist`) en `Documents\Vizka` al terminar cada bloque grande de cambios. Comprueba el ZIP nuevo antes de borrar el anterior.
   - **El juego enseña antes de preguntar** (bucle de la sección 3.3). Nunca un bloque de apuntes para leer.
   - Los **minijuegos se hacen desde el principio**, no se aplazan: son la parte que enseña.
   - Ningún texto en pantalla de más de **3 líneas seguidas**.
9. Crea un `CLAUDE.md` en la raíz del proyecto con estas reglas, para tenerlas presentes en cada sesión.

---

## 1. Concepto

**Género:** RPG educativo de exploración desde arriba, con minijuegos y combates por turnos a base de preguntas.

**Conexión con el Cartucho 01:** el protagonista es el mismo técnico/a de *Almacén en Crisis*. Tras sacar adelante el almacén de Laboratorios Nexo, lo trasladan a la **Planta Química Nexo**, junto al puerto. (Las partidas de los dos juegos son independientes; la conexión es solo de historia.)

**Premisa:** la noche anterior a tu llegada, el **reactor R-101 casi sufre una fuga térmica**. La producción está parada. Además, en cada departamento hay un problema sin resolver:
- en tratamiento de aguas ha aparecido un **sólido blanco desconocido** (UD1);
- un lote de **acetato de etilo huele raro** y no cumple especificaciones (UD2);
- las **disoluciones del laboratorio de aguas** no son fiables (UD3);
- un lote de **producto de limpieza salió con poca concentración**, la reacción **dio más calor de lo normal** y los **depósitos metálicos se están corroyendo** (UD4);
- la **documentación del proceso** (diagramas sin leyenda) está incompleta y el **intercambiador de calor** no recupera bien la energía (UD5).

El **Dr. Gael Ferrer**, director de la planta, te da **30 días**: llega la **Inspectora Montero** para autorizar la ampliación de la planta. Cada departamento es una zona del juego y una unidad del temario. Al resolver los cinco casos descubres que **todos están conectados** y que juntos explican lo que le pasó al R-101. El combate final es **estabilizar el reactor**.

**Principio de diseño (no negociable):**
> **Lo que haces en el juego ES el temario.** Pesar, calcular, nombrar, valorar, leer un diagrama: cada acción aplica una regla del temario. Y como el examen es **tipo test**, todo termina en preguntas de cuatro opciones con el formato del examen.

**Diferencia clave con el Cartucho 01:** esta asignatura tiene **muchos cálculos** (mol, gases, concentraciones, estequiometría, pH, Faraday, calorimetría) y **mucha nomenclatura** (inorgánica y orgánica). Por eso el juego añade mecánicas nuevas de **calcular paso a paso**, **construir nombres y fórmulas** y **ajustar ecuaciones** (sección 3.2).

---

## 2. Estilo visual y sonoro

| Elemento | Especificación |
|---|---|
| Vista | Desde arriba con ligera perspectiva 3/4 |
| Rejilla | Casillas de **16×16 px** |
| Resolución base | **240×160**, escalado entero (×3, ×4…) sin suavizado (`image-rendering: pixelated`) |
| Paleta | Colores suaves y saturados, contornos oscuros de 1 px, sombras de un tono. Ambiente **industrial**: acero, tuberías de colores, depósitos, columnas, luces de alarma |
| Movimiento | Casilla a casilla, 4 direcciones. Cruceta o flechas + botón **A** (acción) y **B** (cancelar/menú) |
| Móvil | En **vertical**: cruceta y botones debajo. En **horizontal**: cruceta a la izquierda, A/B a la derecha y el juego en el centro (ya resuelto en el motor del Cartucho 01) |
| Diálogo | Caja abajo con borde de dos tonos, texto letra a letra, retrato del personaje. El texto se reparte **por igual** entre páginas (ya resuelto en el motor) |
| Interacción | Mirar a un objeto o persona y pulsar A |
| Combate | Pantalla aparte con barras y menú de 4 opciones (las 4 respuestas) |
| Tipografía | Fuente pixel original, legible en móvil, con opción de texto grande. **Debe incluir subíndices y superíndices** (H₂SO₄, 10⁻¹⁴, Fe³⁺) y símbolos (→, ⇌, Δ, °, ·) |
| Música | Chiptune original con Web Audio: hub, una por zona, combate, tensión (reactor) y victoria |
| Efectos | Bip al acertar, zumbido al fallar, alarma al provocar un accidente, burbujeo en reacciones, siseo de vapor, fanfarria al conseguir un sello |

**Protagonista:** el mismo técnico/a original del Cartucho 01 (se elige nombre y aspecto): bata blanca, gafas de seguridad en la frente y carpeta.
**Compañero:** **Tubi**, el tubo de ensayo con patas, vuelve. Da pistas (1 moneda cada una).

### 2.1 Marca VIZKA (igual que en el Cartucho 01)
- **Logo:** la palabra **VIZKA** en letras pixeladas gruesas; **V, I, Z y A en azul** y **la K en verde oscuro**, con contorno oscuro de 1 px.
- **Colores:** azul `#1F5FD6` (brillo `#4F8BEF`) · verde `#146B3A` (brillo `#2E9E5B`) · contorno `#14141C` · fondo claro `#F4F1E8`.
- **Pantalla de arranque:** las letras V-I-Z-K-A caen una a una como bloques; la K llega la última con destello verde y sonido corto de 8 bits (~2 s, se puede saltar).
- **Título:** «VIZKA presenta · Cartucho 02» encima de *Reacción en Cadena*, con la cuenta atrás al examen.
- **Icono de la app:** K verde pixelada sobre fondo azul.
- Reutiliza los recursos de marca que ya genera el motor (`src/art/brand/`).

---

## 3. Sistemas del juego

### 3.1 Recursos
- **Matraces (vidas):** 5 por misión. **Solo se pierden en la fase DEMOSTRAR** (sección 3.3), nunca practicando. Con 0: *GAME OVER — Fuga térmica* y se repite la parte de preguntas de la misión.
- **Presupuesto (monedas):** se gana acertando; se gasta en el **Almacén de Reactivos** (la tienda): pistas de Tubi, vida extra y cosméticos (batas, gafas, cascos de planta).
- **Sellos de Conformidad:** 5, uno por zona, al ganar la pre-auditoría de la Inspectora Montero.
- **Ficha del técnico:** % de dominio de cada apartado, como "niveles de habilidad".
- **Manual del técnico:** fichas que se desbloquean al dominar un concepto (sección 3.3).

### 3.2 Tipos de interacción
**Ya existen en el motor (Cartucho 01):**
1. **Colocar:** arrastrar objetos a su sitio.
2. **Inspeccionar:** recorrer una sala y señalar los fallos.
3. **Revisar documentos:** comparar documentos y decidir con un sello.
4. **Fabricar:** combinar piezas para un encargo.
5. **Gestionar:** simulación por turnos con eventos.
6. **Emparejar:** cartas de memoria.
7. **Diálogo con pregunta.**
8. **Combate** por turnos con preguntas.

**Nuevas, a añadir al motor de forma genérica:**
9. **Calcular (calculadora de turno):** un problema con datos. El jugador, paso a paso: (a) elige la fórmula entre 3–4; (b) arrastra cada dato a su hueco con su unidad; (c) **convierte unidades** si hace falta (°C→K, mL→L, mg→g, % de pureza); (d) opera con una calculadora retro dentro del juego; (e) elige el resultado. En práctica, cada paso se corrige al momento; en DEMOSTRAR, solo se ve el enunciado y 4 resultados cuyos distractores salen de **errores típicos** (usar °C en vez de K, no dividir por el coeficiente, olvidar la pureza, usar 22,4 L fuera de CNPT…).
10. **Construir:** montar con bloques un **nombre** (IUPAC, Stock, tradicional), una **fórmula** o una **configuración electrónica**. Los bloques sobrantes son trampas típicas (sufijo equivocado, prefijo multiplicador, número romano erróneo).
11. **Ajustar:** una ecuación química con ruedas de coeficientes. Debajo, un **contador de átomos** de cada lado se pone verde cuando cuadra. También sirve para semirreacciones redox (contador de electrones).
12. **Valorar (bureta en tiempo real):** abrir la llave de la bureta (rápido / gota a gota), ver el color del indicador, parar en el viraje, **leer el menisco** y calcular. Si te pasas del punto final, el color se queda fijo y te lo explica.
13. **Trazar diagrama:** sobre un BFD, PFD o P&ID, seguir corrientes, colocar símbolos de equipos, descifrar códigos (`TIC-101`) y encontrar corrientes "huérfanas".

**Regla:** cada interacción de los tipos 1–6 y 9–13 termina con **1–3 preguntas tipo test** sobre lo que se acaba de hacer.

### 3.3 Cómo se enseña: el bucle de aprender haciendo (OBLIGATORIO)

Cada concepto del temario pasa por estas 5 fases, en este orden:

1. **VER:** un personaje hace la acción una vez delante del jugador, con **1 frase** como mucho. *"Mira: para pasar de gramos a moles, divido por la masa molar."*
2. **PROBAR:** el jugador lo hace él mismo con una de las mecánicas de 3.2.
3. **FALLAR SIN CASTIGO:** en la práctica **no se pierden vidas**. Si se equivoca, hay consecuencia visual (humo, el matraz se enturbia, la aguja se va al rojo) y Tubi explica la regla en **1–2 líneas**.
4. **ENTENDER:** al acertar **3 veces seguidas** un concepto se desbloquea una **Ficha del Manual** (máx. 4 líneas, con la fórmula o la regla). Las fichas se consultan en el menú *Manual del técnico*; nunca son lectura obligatoria.
5. **DEMOSTRAR:** solo después llegan las **preguntas tipo test** de ese concepto. Aquí sí se pierden vidas.

Reglas:
- **Nunca se pregunta algo que el juego no haya enseñado antes** (salvo en la Auditoría final).
- **Prohibidos los bloques de texto de más de 3 líneas.** Si hay que explicar más, se parte en acciones.
- Cada dato que salga en una pregunta se ha **tocado con las manos** antes.
- Al repasar una misión, los minijuegos ya superados se pueden **saltar con B**.

### 3.4 Consecuencias y explicación (fase DEMOSTRAR)
Al fallar una pregunta:
1. Feedback dentro del juego (la aguja de temperatura sube, salta una alarma, Montero apunta en su libreta).
2. Pierdes 1 matraz.
3. **Caja de explicación (máx. 2 líneas):** por qué la correcta es correcta y por qué la tuya no, con referencia (`📖 UD4 · 1.3`). En preguntas de cálculo, la explicación dice **en qué paso estaba el error**.
4. La pregunta entra en la cola de repaso.

---

## 4. Motor de aprendizaje

### 4.1 Banco de preguntas

Reparto según el peso real de cada unidad en los PDF, con dos mínimos: **cada subapartado (1.1, 1.2…) con al menos 4 preguntas** y **cada introducción de bloque (el apartado 1, 2… sin subapartado) con al menos 2**:

| Unidad | Páginas | Peso | Preguntas |
|---|---|---|---|
| UD1 Elementos y compuestos inorgánicos | 48 | ~16,5 % | **126** |
| UD2 Funciones orgánicas | 59 | ~20,3 % | **120** |
| UD3 Mezclas y disoluciones | 76 | ~26,1 % | **158** |
| UD4 Reacciones químicas | 51 | ~17,5 % | **105** |
| UD5 Procesos de producción química | 57 | ~19,6 % | **115** |
| **Total** | 291 | | **624** |

- **Prioridad máxima:** si Daniel aporta autoevaluaciones del campus o exámenes anteriores, entran primero (`"origen": "campus"`) y se generan variantes.
- **Al menos el 25 % de las preguntas de UD1, UD3 y UD4 deben ser de cálculo** (tipo "calcula…", con resultado numérico y distractores de errores típicos).

**Formato (`content/quimica/preguntas.json`), igual que en el Cartucho 01, más dos campos:**
```json
{
  "id": "UD4-1.3-007",
  "unidad": 4,
  "apartado": "1.3",
  "tema": "Reactivo limitante",
  "dificultad": 2,
  "tipo": "calculo",
  "enunciado": "Se mezclan 2 mol de N₂ y 5 mol de H₂ para formar NH₃ (N₂ + 3H₂ → 2NH₃). ¿Cuál es el reactivo limitante?",
  "opciones": ["N₂, porque hay menos moles", "H₂, porque 5/3 < 2/1", "N₂, porque 2/1 < 5/3", "Ninguno, están en proporción exacta"],
  "correcta": 1,
  "explicacion": "Se divide moles entre coeficiente: N₂ = 2/1 = 2; H₂ = 5/3 ≈ 1,67. El menor cociente es el limitante: H₂.",
  "error_tipico": "comparar moles sin dividir por el coeficiente",
  "formula": "cociente = n / coeficiente",
  "origen": "generada",
  "mision": "M4.1"
}
```
- `tipo`: `concepto` | `dato` | `calculo` | `caso` | `nomenclatura`.
- `formula`: solo en preguntas de cálculo; enlaza con la colección *Fórmulas de Oro*.

**Reglas de calidad:**
- Una sola respuesta correcta, sin ambigüedad.
- Distractores salidos de **confusiones reales**: cifras parecidas (22,4 / 24,5 / 24,8 L), conceptos vecinos (SN1/SN2, E1/E2, ánodo/cátodo en pila y en electrólisis, BFD/PFD/P&ID, molaridad/molalidad), sufijos (-ito/-ato, -oso/-ico, -al/-ona/-ol).
- Mezcla de tipos y de dificultad: 1 (reconocer), 2 (aplicar), 3 (caso o cálculo con trampa).
- Las opciones se barajan cada vez.
- **Química bien escrita:** subíndices, cargas y estados (s), (l), (g), (ac) correctos.

### 4.2 Repetición espaciada (Leitner) — igual que en el Cartucho 01
5 cajas; acierto → sube; fallo → caja 1. Intervalos: mismo día/día siguiente, 2, 4, 7 y 14 días. **Desde el 8 de enero se acortan a la mitad.**

### 4.3 Modos de juego
| Modo | Qué es | Duración |
|---|---|---|
| **Historia** | Mapa, misiones, minijuegos | Libre |
| **Turno de noche** | Repaso diario: lo que toca según Leitner + 5 nuevas **ya practicadas**. Ambientado en la sala de control de noche. Si aún no hay nada practicado, dice que primero se haga una misión | 10–15 min |
| **Pre-auditoría** | Combate contra la Inspectora Montero al final de cada zona, con preguntas de esa unidad | ~10 min |
| **Auditoría final** | Simulacro del examen: preguntas de las 5 unidades en proporción a su peso, **60 minutos**, sin pistas ni explicaciones hasta el final | 60 min |
| **Entrenamiento por apartado** | Practicar solo un apartado (por ejemplo `UD3-3.2 Concentraciones químicas`) | Libre |
| **Laboratorio de cálculo** | Solo problemas numéricos, por tipo de fórmula | Libre |

> El número de preguntas de la Auditoría final es **configurable** (`config.json → examen.numPreguntas`, por defecto 40).

### 4.4 Ficha del técnico
Igual que en el Cartucho 01: % de acierto por unidad y apartado (últimas 10 respuestas), colores 🟥 <50 % · 🟧 50–69 % · 🟨 70–84 % · 🟩 ≥85 %, los 5 **puntos débiles** con botón de entrenar, **predicción de nota** ponderada y racha del Turno de noche. **Nuevo:** % de acierto en **preguntas de cálculo** por separado.

### 4.5 Guardado
Automático en `localStorage` (con `try/catch`) tras cada acción, y botón de **exportar/importar partida** como archivo.

---

## 5. Mundo y personajes

### 5.1 Mapa central: la Planta Química Nexo
Explanada industrial junto al puerto: tuberías de colores por el suelo y en alto, depósitos, chimeneas con vapor y grúas al fondo. Al principio la planta está **parada y en penumbra**; se ilumina y arranca zona a zona según avanzas.

```
                 [ REACTOR R-101 ]  (torre central; se abre con 5 sellos)
                         |
 [ZONA 2: Laboratorio  [EXPLANADA]  [ZONA 3: Sala de
  de Orgánica]             |          Disoluciones]
         \       [Almacén de Reactivos]      /
 [ZONA 1: Laboratorio ————+———— ZONA 4: Nave de
  de Inorgánica]           |          Reacciones]
              [ZONA 5: Sala de Control y Planta de Proceso]
```
- Solo la Zona 1 está abierta al principio; cada sello abre la siguiente.
- **Paneles de planta** en la explanada: cada uno es una píldora del temario y desbloquea preguntas extra (misión «Paneles de la Explanada»).
- El **Almacén de Reactivos** (tienda) es un guiño al Cartucho 01: el encargado dice que lo organizó "un técnico de Laboratorios Nexo" (el propio jugador).

### 5.2 Personajes (todos originales)
| Personaje | Rol | Aparece en |
|---|---|---|
| **Dr. Gael Ferrer** | Director de la planta y mentor; da las misiones principales | Todas |
| **Tubi** | Compañero, da pistas | Siempre |
| **Inspectora Montero** | Inspectora de seguridad industrial (normativa Seveso). Seria pero justa. Pre-auditorías | Final de cada zona y reactor |
| **Nuria** | Analista de química inorgánica, fan de la tabla periódica | Zona 1 |
| **Óscar** | Químico orgánico de control de calidad de disolventes | Zona 2 |
| **Bea** | Técnica de disoluciones, obsesionada con el menisco | Zona 3 |
| **Víctor** | Jefe de turno de la nave de reacciones | Zona 4 |
| **Ramón** | Operador veterano de la sala de control | Zona 5 |
| **Iris** | Ingeniera de proceso y eficiencia energética | Zona 5 y reactor |

---

## 6. Niveles (cobertura completa del temario)

Cada misión indica: **apartados**, **nº de preguntas**, **mecánica** (según 3.2) y **qué tiene que aprender** (datos que tienen que salir sí o sí). Todas siguen el bucle de 3.3.

---

### NIVEL 1 — ZONA 1: «El Cristal Misterioso» (UD1 · Elementos y compuestos químicos inorgánicos)

**Historia:** en tratamiento de aguas ha aparecido un **sólido cristalino blanco, poco soluble**, que con ácido suelta un gas y forma un precipitado. Nuria y tú tenéis que identificarlo: pesarlo, calcular moles, estudiar el gas, consultar la tabla periódica, nombrarlo y explicar su enlace.
**Mapa:** laboratorio con balanza analítica, campana, una tabla periódica gigante en el suelo (que se puede pisar), un "museo" de modelos atómicos y una fragua de enlaces.

#### M1.1 — «La Balanza de Avogadro» · El mol (1, 1.1–1.4) · **18 preguntas**
**Mecánicas:** Calcular + Construir. Pesas muestras y conviertes gramos ↔ moles ↔ partículas ↔ litros. Después, de un análisis en % sacas la fórmula empírica y la molecular.
**Qué tiene que aprender:**
- **Mol** = cantidad de sustancia con exactamente **6,022 × 10²³** entidades (número de Avogadro fijado como **constante exacta en 2019**). Contar un mol de granos de arena a uno por segundo llevaría unos 19 billones de años. El mol **no es** una unidad de masa ni de volumen.
- **Masa molar** (g/mol) = masa de un mol; en elementos coincide con la masa atómica relativa; en compuestos, suma de masas atómicas. **No confundir con masa molecular** (de una molécula, en u). Usar al menos 4 cifras significativas.
- **masa = moles × masa molar**.
- **Volumen molar:** **22,4 L/mol en CNPT (0 °C y 1 atm)**; a 25 °C y presión atmosférica, **≈24,5 L/mol** (ver Expediente 2). Ejemplo: 44,8 L de O₂ en CNPT = 2 mol. Desviaciones en gases reales a P o T extremas.
- **Composición porcentual** = masa del elemento / masa molar × 100. **Fórmula empírica** (proporción más simple: % → moles → dividir por el menor) y **molecular** (múltiplo entero de la empírica; necesita la masa molar). Error típico: **redondear antes de tiempo**.

#### M1.2 — «La Cámara de Gases» · Leyes de los gases (2, 2.1–2.4) · **18 preguntas**
**Mecánicas:** Gestionar + Calcular. Una cámara con jeringa, manómetro y baño térmico: mueves el émbolo o la temperatura y ves cambiar P, V y T en tiempo real. Luego, el gas de la muestra en un tubo graduado.
**Qué tiene que aprender:**
- **Boyle-Mariotte:** a T constante, **P₁V₁ = P₂V₂** (inversa; isoterma = hipérbola). Errores: no mantener T, fugas, unidades distintas.
- **Charles-Gay Lussac:** a P constante, **V₁/T₁ = V₂/T₂**, **T siempre en kelvin** (isobara lineal). Error típico: usar °C.
- **Gases ideales: PV = nRT.** R = **0,082 atm·L/(mol·K)** · **8,314 J/(mol·K)** · **62,4 mmHg·L/(mol·K)**; coherencia total de unidades. Ecuación combinada **P₁V₁/T₁ = P₂V₂/T₂** si n es constante.
- **Dalton:** P_total = suma de presiones parciales; **Pᵢ = Xᵢ · P_total**, con **Xᵢ = nᵢ / n_total**. Aire: **N₂ 78,1 %, O₂ 20,9 %, Ar 0,9 %**; P atmosférica 760 mmHg. Solo vale para gases que **no reaccionan** entre sí. Error: confundir fracción molar con fracción en masa.

#### M1.3 — «El Museo de los Átomos» · Átomo y modelos atómicos (3, 3.1–3.4) · **18 preguntas**
**Mecánicas:** Colocar (ordenar modelos en una línea del tiempo y emparejar con su experimento) + Construir (configuraciones electrónicas con "cajitas" de orbitales y flechas de espín).
**Qué tiene que aprender:**
- **Dalton (1803):** esferas indivisibles y macizas. **Thomson (1897):** "pudín de pasas", esfera positiva con electrones. **Rutherford (1911):** partículas alfa contra lámina metálica → núcleo pequeño y denso; electrones orbitando; problema: según la física clásica colapsarían.
- **Bohr (1913):** órbitas estacionarias permitidas sin emitir radiación; al saltar de mayor a menor energía se **emite un fotón**; espectros como "huella dactilar"; solo funciona bien para el **hidrógeno**; choca con el principio de incertidumbre de Heisenberg.
- **Modelo cuántico:** **orbital** = región con ~**90 %** de probabilidad de encontrar el electrón (no una trayectoria). Números cuánticos: **n** (nivel), **l** (forma: 0 = s, 1 = p, 2 = d, 3 = f), **m_l** (orientación), **m_s** (espín ±1/2).
- **Configuración electrónica:** **Aufbau** (orden 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p), **Pauli** (máx. 2 electrones por orbital con espín opuesto; s = 2, p = 6, d = 10, f = 14), **Hund** (llenar orbitales iguales con espines paralelos antes de emparejar). Ejemplo O: 1s²2s²2p⁴. Anomalía del **Cu: [Ar]4s¹3d¹⁰** (subcapa d llena más estable). Electrones de valencia = los de la capa más externa.

#### M1.4 — «La Tabla Viva» · Tabla periódica (4, 4.1–4.4) · **18 preguntas**
**Mecánicas:** Colocar (recolocar elementos en una tabla gigante desordenada) + Emparejar (familias ↔ propiedades).
**Qué tiene que aprender:**
- **Mendeléiev (1869):** ordenó por **masa atómica** y dejó **huecos** para elementos por descubrir. **Moseley:** con rayos X demostró que el criterio correcto es el **número atómico**.
- **Grupos** (verticales, 1–18) = misma configuración externa → propiedades parecidas. **Periodos** (horizontales, 7) = llenado de un nivel. Grupo 1 forma cationes +1; grupos de transición 3–12, varios estados de oxidación. Gases nobles (18) configuración completa; halógenos (17) muy electronegativos.
- **Metales** (~**75 %** de la tabla): pierden electrones, brillo, conducen, maleables y dúctiles, se corroen. **No metales:** ganan electrones, aislantes, frágiles. **Metaloides** (Si, Ge, As): semiconductores. Casos: aluminio con óxido anfótero; carbono conduce como grafito pero no como diamante.
- **Transición:** llenado de orbitales d, iones coloreados, magnetismo, catalizadores. **Tierras raras:** lantánidos (57–71, estables) y actínidos (89–103, mayoría radiactivos). **Contracción lantánida** (Hf y Zr casi del mismo radio).

#### M1.5 — «Tendencias» · Propiedades periódicas (5, 5.1–5.4) · **18 preguntas**
**Mecánica:** Gestionar (mapa de calor). Pintas flechas de tendencia en la tabla y luego ordenas elementos por radio, energía de ionización, afinidad y electronegatividad.
**Qué tiene que aprender:**
- **Radio atómico:** **disminuye hacia la derecha** en un periodo (más carga nuclear efectiva) y **aumenta al bajar** en un grupo. **Cationes más pequeños** que su átomo; **aniones más grandes**. **Fe³⁺ < Fe²⁺**. Radios: **Na⁺ 102 pm, K⁺ 138 pm, Mg²⁺ 72 pm, Ca²⁺ 100 pm**.
- **Energía de ionización** (arrancar el electrón más externo de un átomo gaseoso): **aumenta hacia la derecha**, **disminuye al bajar**; máximos en gases nobles. Las sucesivas crecen, con un salto al romper una configuración estable (Na forma Na⁺ pero no Na²⁺; Mg forma Mg²⁺).
- **Afinidad electrónica:** aumenta hacia la derecha; **máximo en el cloro** (no en el flúor, por repulsión en un átomo tan pequeño); gases nobles casi nula; la **segunda afinidad es siempre endotérmica**.
- **Electronegatividad (Pauling, F = 4,0):** aumenta hacia la derecha y disminuye al bajar; orden **F > O > N > Cl**. Diferencia **< 0,4 covalente apolar**, **0,4–1,7 covalente polar**, **> 1,7 iónico**. Error: olvidar la geometría al juzgar la polaridad de la molécula.

#### M1.6 — «El Taller de Nombres» · Nomenclatura y formulación inorgánica (6, 6.1–6.4) · **18 preguntas**
**Mecánica:** Construir. Llegan frascos sin etiqueta: hay que montar nombre ↔ fórmula con bloques (prefijos, raíces, sufijos, números romanos, iones). Luego, armar complejos de coordinación con un metal central y ligandos.
**Qué tiene que aprender:**
- **Óxidos:** básicos (metal + O → con agua dan hidróxidos) y ácidos o **anhídridos** (no metal + O → con agua dan ácidos). Nomenclatura **sistemática** (mono-, di-, tri-) y **de Stock** (número romano). Ejemplos: **CuO = óxido de cobre(II), negro**; **Cu₂O = óxido de cobre(I), rojizo**; CuCl₂ = cloruro de cobre(II).
- **Hidruros** metálicos y no metálicos (en los no metálicos **el H se escribe primero**). **Sales binarias:** metal + no metal, anión en **-uro**.
- **Oxoácidos:** H + elemento central + O; **hipo-…-oso < -oso < -ico < per-…-ico**. **Oxosales:** **-oso → -ito**, **-ico → -ato**. Iones poliatómicos con su carga; equilibrar cargas.
- **Hidróxidos** (grupo OH⁻; alcalinos solubles y fuertes). **Sales ácidas:** prefijo **hidrogeno-** (o **bi-**, como bicarbonato). **Sales dobles:** dos cationes en orden alfabético. **Sales básicas:** con OH⁻ extra. Error: confundir sales ácidas y básicas.
- **Coordinación:** átomo central + ligandos; **número de coordinación**; ligandos **mono-, bi- o polidentados**. Ligandos aniónicos en **-o** (cloro, ciano); neutros con nombre propio (**H₂O = acuo**, **NH₃ = amino**, según el temario). Ligandos en **orden alfabético**, prefijos griegos, estado de oxidación en romano; en complejos **aniónicos el metal acaba en -ato**.

#### M1.7 — «La Fragua de Enlaces» · Enlace químico (7, 7.1–7.4) · **18 preguntas**
**Mecánicas:** Fabricar (unir átomos y ver qué enlace sale según la diferencia de electronegatividad) + Inspeccionar (banco de pruebas: solubilidad, conductividad, fusión, **prueba de la llama**) para identificar por fin el cristal misterioso.
**Qué tiene que aprender:**
- **Iónico:** transferencia de electrones (metal + no metal, diferencia > 1,7); **red cristalina**, **energía reticular**; altos puntos de fusión, frágiles; solubles en agua por **solvatación** (no todos: hay sales poco solubles); **conducen fundidos o disueltos, no en sólido**.
- **Covalente:** se comparten electrones; **estructuras de Lewis**; geometría por **VSEPR** (lineal, angular, trigonal plana, tetraédrica, bipiramidal trigonal, octaédrica); polar si la diferencia está entre 0,4 y 1,7. **CCl₄:** enlaces polares pero molécula **apolar** por simetría. Enlaces múltiples restringen la rotación. Puentes de hidrógeno.
- **Metálico:** **mar de electrones deslocalizados**; conductividad eléctrica y térmica, brillo, **maleabilidad y ductilidad** (capas que se deslizan). En metales conducen los electrones; en disoluciones iónicas, los iones.
- **Identificación:** solubilidad, conductividad, comportamiento térmico y **prueba de la llama** (cada metal da un color). **Seguridad:** iónicos → controlar humedad y pH; covalentes → proteger de luz UV, oxígeno y calor; metálicos → evitar corrosión. "Natural" no significa "sin riesgo"; evaluar compatibilidad antes de mezclar.

#### 🏆 Pre-auditoría 1 — Inspectora Montero · **15 preguntas de la UD1** (≥70 %) → **Sello de Análisis**

---

### NIVEL 2 — ZONA 2: «El Disolvente Impuro» (UD2 · Clasificación de las funciones orgánicas)

**Historia:** un lote de **acetato de etilo** de un proveedor nuevo **huele raro** y tiene propiedades fuera de especificación. Óscar sospecha de impurezas orgánicas. Hay que nombrarlas, saber qué grupo funcional tienen, identificarlas en el laboratorio y prever cómo reaccionarán.
**Mapa:** laboratorio de orgánica con modelos moleculares de bolas y varillas gigantes, un espectrómetro IR, una zona de ensayos con tubos de colores y una "arena" para los mecanismos de reacción.

#### M2.1 — «El Carbono Camaleón» · Átomo de carbono (1, 1.1–1.4) · **22 preguntas**
**Mecánicas:** Construir (configuración del C y promoción electrónica) + Fabricar (con un kit de modelos, montar moléculas sp³, sp² y sp y ver su forma en 3D).
**Qué tiene que aprender:**
- C: **1s² 2s² 2p²** (fundamental, 2 enlaces) → promoción **1s² 2s¹ 2p³** (4 electrones desapareados) → **sp³: 4 enlaces equivalentes**. La energía de promoción se compensa con los enlaces formados.
- **sp³:** 4 orbitales, **tetraédrica, 109,5°**, solo enlaces simples (saturados). **sp²:** 3 orbitales, **trigonal plana, 120°**, enlace π con el p sin hibridar (doble enlace). **sp:** 2 orbitales, **lineal, 180°**, dos enlaces π (triple enlace). Ver Expediente 8 sobre los aromáticos.
- **Concatenación:** cadenas lineales, ramificadas y cíclicas; anillos de **5 y 6** muy estables; aromáticos estabilizados por deslocalización; heterociclos.
- **Tetravalencia:** siempre 4 enlaces; **quiralidad** si el C tiene 4 grupos distintos (enantiómeros); carbonos **primarios, secundarios, terciarios y cuaternarios**.

#### M2.2 — «Bautizo IUPAC» · Nomenclatura orgánica (2, 2.1–2.4) · **30 preguntas**
**Mecánica:** Construir. Dibujos de moléculas en una pizarra: hay que elegir la cadena principal, numerarla y montar el nombre con bloques. Y al revés: del nombre a la estructura.
**Qué tiene que aprender:**
- **Reglas básicas:** cadena principal = la más larga (si empatan, la de más sustituyentes); numerar para dar **números más bajos** a los sustituyentes; sustituyentes en **orden alfabético**, con di-, tri-, tetra-; números separados por **comas** y de las letras por **guiones**. Raíces: **met, et, prop, but, pent, hex, hept, oct, non, dec**; radicales en **-ilo**. Ejemplo: 2-metilpentano y su isómero 3-metilpentano.
- **Insaturados:** el doble enlace va **siempre** en la cadena principal aunque haya otra más larga; terminación **-eno**; numerar para que el doble enlace tenga el número más bajo; **-dieno**, **-ino**, **-en-ino** (ej. 1-buten-3-ino; 1,3-butadieno; 2-buteno; 2-butino). **cis/trans** y **E (opuestos) / Z (juntos)** con prioridades de Cahn-Ingold-Prelog. **Etileno = eteno; propileno = propeno.**
- **Aromáticos:** benceno C₆H₆; **tolueno = metilbenceno**; **orto (1,2), meta (1,3), para (1,4)**; m-xileno = 1,3-dimetilbenceno; **fenilo C₆H₅–** vs **bencilo C₆H₅CH₂–**; policíclicos (naftaleno, antraceno).
- **Grupos funcionales:** prioridad **ácido carboxílico > éster > amida > aldehído > cetona > alcohol > amina > éter**. Sufijos **-al**, **-ona**, **-ol**, **-amina**; prefijos si no son principales: **hidroxi-, oxo-, amino-**. El C del carboxilo y del aldehído es el **1**. **Ésteres:** «-oato de alquilo» (**acetato de etilo = etanoato de etilo**). Ejemplo: **ácido 2-amino-3-hidroxipropanoico**.

#### M2.3 — «Enlaces de Carbono» · Enlaces del carbono (3, 3.1–3.4) · **22 preguntas**
**Mecánicas:** Gestionar (girar enlaces: el simple gira, el doble y el triple se bloquean) + Colocar (ordenar enlaces por longitud, energía y reactividad; colocar dipolos en enlaces C–heteroátomo).
**Qué tiene que aprender:**
- **C–C simple:** σ por solapamiento frontal sp³; **~346 kJ/mol** (ver Expediente 3), **1,54 Å**, **giro libre** (barrera ~12 kJ/mol); conformaciones **alternada (más estable)** y **eclipsada**; prácticamente **apolar**; IR 1000–1300 cm⁻¹. Cadenas lineales largas más viscosas; ramificadas más fluidas.
- **C=C doble:** σ + π; **~602 kJ/mol** (π ~256), **1,34 Å**, **sin giro**, isomería cis/trans; sitio de **adiciones**; se oxida (enranciamiento); conjugación (color, p. ej. betacaroteno); IR **1620–1680 cm⁻¹**; ¹H-RMN **5–6 ppm**. Estabilidad: tetrasustituido > trisustituido > disustituido > monosustituido.
- **C≡C triple:** sp lineal, **~835 kJ/mol** (σ ~369, dos π ~233), **1,20 Å**; alquinos terminales **ácidos (pKa ≈ 25)**; adición en dos etapas; IR **2100–2260 cm⁻¹** y ≡C–H **3200–3300 cm⁻¹**.
- **C–heteroátomo:** electronegatividades **C 2,5 · O 3,5 · N 3,0 · F 4,0 · Cl 3,0 · Br 2,8 · I 2,5 · S 2,5**. C–O polaridad moderada (puentes de H en alcoholes); éteres = disolventes apróticos polares; **C=O muy polarizado** (ataque nucleofílico); amidas planas por resonancia; **C–F muy fuerte (485 kJ/mol)**; C–I el más lábil; C–S, tioles y puentes disulfuro.

#### M2.4 — «Detective de Grupos Funcionales» · Funciones orgánicas (4, 4.1–4.4) · **24 preguntas**
**Mecánicas:** Inspeccionar + Revisar documentos. Ensayos en tubos (Fehling, Lucas, ninhidrina, tornasol) con su resultado visual, y espectros IR donde hay que marcar las bandas. Al final identificas las impurezas del acetato de etilo. Después, la sala de riesgos: asignar a cada compuesto su peligro y su medida.
**Qué tiene que aprender:**
- **Oxigenadas:** **alcoholes** (–OH; etanol, glicerol, propilenglicol; puentes de H); **éteres** (R–O–R', estables; PEG); **aldehídos** (R–CHO, muy reactivos: hemiacetales, acetales, bases de Schiff); **cetonas** (R–CO–R', menos reactivas; acetona); **ácidos carboxílicos** (–COOH, ácidos, forman sales, ésteres, amidas); **ésteres** (–COO–, polaridad intermedia; su degradación principal es la **hidrólisis**). Esterificación ácido acético + etanol → acetato de etilo.
- **Nitrogenadas:** **aminas** primarias, secundarias y terciarias (básicas; según el temario, **alifáticas pKb 3–4**, **anilina pKb ≈ 9**); **aminoácidos** anfóteros con punto isoeléctrico; **aminas cuaternarias** con carga positiva permanente; **amidas** (–CONH–, más estables que los ésteres); **nitrilos** (–CN). pH de máxima estabilidad de las aminas **6,5–8,5**.
- **Identificación:** **Fehling → aldehídos, precipitado rojo ladrillo (Cu₂O)**; **Lucas** (HCl/ZnCl₂): **terciarios turbidez inmediata**, secundarios al calentar, primarios no; **ninhidrina → aminas, violeta**. **FTIR:** O–H **3200–3600**; C=O **1650–1750**; éster **1735 + 1300–1000**; ácido 2500–3300; amina 3300–3500 cm⁻¹. **RMN:** H aldehídico **9–10 ppm**; carbonilo de aldehído 200–205, cetona 200–210, ácido 170–180 ppm. **MS:** alcoholes pierden agua (−18 Da). HPLC, voltametría, tiras reactivas; combinar técnicas.
- **Riesgos:** **metanol** (→ formaldehído y ácido fórmico; ceguera); etanol inflamable; aldehídos sensibilizantes; aminas aromáticas como la **PPD** (dermatitis); ácidos carboxílicos de bajo peso molecular (quemaduras); disolventes (desengrasan la piel, SNC); **nitrosaminas** en amidas; **éteres glicólicos** (2-metoxietanol, dietilenglicol: tóxicos para la reproducción y el riñón); fotoactivación de aromáticos; **peróxidos orgánicos lejos de aminas, ácidos y azufrados**; almacenar termolábiles **por debajo de 25 °C**.

#### M2.5 — «La Arena de Mecanismos» · Reacciones orgánicas (5, 5.1–5.4) · **22 preguntas**
**Mecánicas:** Combate de práctica (eliges reactivo, disolvente y temperatura para "dirigir" la reacción al producto pedido) + Fabricar (oxidar y reducir: alcohol ↔ aldehído ↔ ácido).
**Qué tiene que aprender:**
- **Sustitución:** **SN2** (un paso, **inversión de configuración**, **v = k[RX][Nu⁻]**, favorecida en **primarios** y en **disolventes apróticos polares** como el DMSO) vs **SN1** (carbocatión, **racemización**, **v = k[RX]**, favorecida en **terciarios** y **disolventes próticos polares**). Buenos grupos salientes: tosilatos, mesilatos, haluros (**no el fluoruro**). Alílicos: SN1 incluso en primarios. Control cinético (baja T) vs termodinámico (alta T).
- **Eliminación:** **E1** (carbocatión, v = k[sustrato], posibles reordenamientos) vs **E2** (concertada, geometría **antiperiplanar**, v = k[sustrato][base]). **Zaitsev:** alqueno **más sustituido**; con bases voluminosas (**terc-butóxido**) sale el **menos sustituido** (Hofmann). La **temperatura alta favorece la eliminación**; bases fuertes y nucleófilos débiles también. Regla de Bredt.
- **Adición:** electrofílica con carbocatión; **Markovnikov** (el H va al C con más H); **anti-Markovnikov** con HBr + peróxidos o hidroboración-oxidación; halógenos con **ion halonio → adición anti**; **hidrogenación catalítica syn** (Pd, Pt, Ni; velocidad terminales > … > tetrasustituidos); hidratación (oximercuración sin reordenamientos); adición 1,4 en dienos conjugados.
- **Redox orgánica:** alcoholes **primarios → aldehído → ácido**; **secundarios → cetona**; **terciarios no se oxidan**. **Dicromato** (fuerte, tóxico) · **PCC/PDC** (suave, se queda en aldehído) · **Swern** (DMSO + cloruro de oxalilo, −60 °C, sin cromo) · **Wacker** (alquenos terminales → metilcetonas). **NaBH₄** reduce aldehídos y cetonas (no ésteres ni amidas) · **LiAlH₄** reduce casi todo, necesita condiciones anhidras y con agua libera H₂ · CBS (enantioselectiva) · níquel Raney.

#### 🏆 Pre-auditoría 2 — **15 preguntas de la UD2** → **Sello de Calidad Orgánica**

---

### NIVEL 3 — ZONA 3: «Disoluciones de Fiar» (UD3 · Preparación de mezclas y disoluciones)

**Historia:** el laboratorio de aguas necesita **500 mL de HCl 0,1 M**, un **tampón de pH 7,0** para calibrar el pH-metro, **patrones de NaCl** para la recta del conductímetro y **valorar una disolución de NaOH** con un patrón primario. Bea te enseña a hacerlo todo bien, con seguridad, orden y trazabilidad.
**Mapa:** sala blanca con balanza analítica en mesa antivibratoria, estanterías de material volumétrico, bureta con agitador magnético, armario de patrones, contenedores de residuos de colores y un fregadero de lavado.

#### M3.1 — «¿Qué es una disolución?» · Disoluciones (1, 1.1–1.4) · **18 preguntas**
**Mecánicas:** Colocar (clasificar mezclas por estados, cantidad de soluto y naturaleza) + Gestionar (curva de solubilidad: subir y bajar la temperatura y ver cuándo precipita).
**Qué tiene que aprender:**
- **Disolución** = mezcla **homogénea** a nivel molecular; **soluto** (menor proporción o el que cambia de estado) y **disolvente**. Tipos por estado: gas-gas (aire), sólido-líquido (las más comunes), líquido-líquido (miscibilidad, etanol-agua), gas-líquido (**ley de Henry**), sólido-sólido (aleaciones como el bronce).
- Por cantidad: **diluida (< 0,1 M)**, **concentrada (> 1 M)**, **saturada** (equilibrio con sólido), **sobresaturada** (metaestable). Por naturaleza: **moleculares**, **iónicas**, **electrolitos fuertes** (ionización completa) y **débiles**. **Verdaderas (< 1 nm)** vs **coloidales (1–100 nm)**.
- **Solubilidad** = máximo de soluto a una temperatura. Casi todas las sales aumentan con T (KNO₃ mucho, NaCl apenas); **solubilidad retrógrada** (sulfato cálcico, hidróxido cálcico). Gases: menos solubles al subir T, más al subir P (Henry). **"Lo semejante disuelve lo semejante"**; alcoholes cortos miscibles, largos poco; el pH cambia la solubilidad de ácidos y bases débiles; **ion común** la reduce.
- **Proceso molecular:** 3 etapas (romper el soluto y separar el disolvente, endotérmicas; solvatación/hidratación, exotérmica); entropía favorable; cinética (superficie, agitación, temperatura). Ejemplo: KMnO₄ se disuelve; **CaCO₃ prácticamente insoluble** (energía reticular > hidratación).

#### M3.2 — «El Banco de Propiedades» · Propiedades de las disoluciones (2, 2.1–2.4) · **18 preguntas**
**Mecánicas:** Calcular (propiedades coligativas, pH) + Gestionar (calibrar el pH-metro con 3 tampones, medir conductividad y densidad con picnómetro).
**Qué tiene que aprender:**
- **Coligativas** (dependen del **número de partículas**, no de su naturaleza): **ΔT_f = K_f·m** (descenso crioscópico); **ΔT_b = K_b·m** (elevación ebulloscópica); **π = MRT** (presión osmótica, R = 0,0821); **P = P₀·X** (Raoult). **Factor de Van't Hoff i** para electrolitos. Usos: masas molares (crioscopía, osmometría).
- **Conductividad** (S/m o mS/cm): depende de iones, movilidad y carga; conductividad molar **Λ = κ/c**; **ley de Ostwald**; calibrar con **KCl**; **sube ~2 % por °C**; **agua destilada < 5 µS/cm**, **agua de mar ~50 000 µS/cm**; valoraciones conductimétricas.
- **pH = −log[H⁺]**; **K_w = 1,0 × 10⁻¹⁴ a 25 °C**; **pH + pOH = 14**; ácido fuerte HCl 0,01 M → pH 2; ácidos débiles con **K_a**; **tampones** y **Henderson-Hasselbalch: pH = pK_a + log([A⁻]/[HA])**. **Calibración con tampones 4,00 · 7,00 · 9,21**. Aguas naturales **pH 6,5–8,5**.
- **Densidad ρ = m/V**: **picnómetro** (método de referencia), **densímetro** (Arquímedes), **balanza de densidad** (±0,0001 g/mL). Depende de T (coef. 2–5 × 10⁻⁴ /°C). Grado alcohólico por densidad. Ejemplo: 1,0948 g/mL ≈ 24,2 % m/m de sacarosa.

#### M3.3 — «La Calculadora de Bea» · Cálculo de concentraciones (3, 3.1–3.4) · **24 preguntas**
**Mecánica:** Calcular (la más importante de la zona). Encargos reales: "¿cuántos gramos para 500 mL 0,2 M de NaOH?", "¿cuántos mL de HCl comercial para…?".
**Qué tiene que aprender:**
- **Físicas:** **% m/m** (no depende de T; ideal para concentrados); **% v/v** (líquidos, medir a 20 °C); **% m/v** (g/100 mL; laboratorios clínicos). La **densidad** une unas con otras. Los **volúmenes no siempre se suman** (solo en diluidas).
- **Químicas:** **molaridad M = n/V(L)** (refiere al volumen **final**; matraz aforado); **m = M · V · Mr**; ejemplo: 500 mL 0,2 M de NaOH = **4,0 g**. **Molalidad m = n/kg de disolvente** (no depende de T; coligativas). **Normalidad N = equivalentes/L = M · z** (HCl z = 1, H₂SO₄ z = 2, H₃PO₄ z = 3 en neutralización completa); está en desuso porque depende de la reacción.
- **Conversiones:** **M = (% m/m · ρ · 10) / Mr**; **M = (% m/v · 10) / Mr**; tablas de ácidos y bases comerciales; temperatura de referencia 20 °C.
- **Diluciones: C₁V₁ = C₂V₂**; **diluciones seriadas** (factor 1:10 = 1 parte + 9 de disolvente); **mezclas: C_f = (C_A·V_A + C_B·V_B)/(V_A + V_B)**. Orden: medir el concentrado, llevar al matraz, añadir disolvente, homogeneizar y enrasar.

#### M3.4 — «Pesar y Medir» · Medidas de masas y volúmenes (4, 4.1–4.4) · **20 preguntas**
**Mecánicas:** Gestionar (balanza: estabilizar, tarar, pesar por diferencia sin abrir puertas de golpe) + Colocar (elegir el material para cada medida) + minijuego del **menisco** (bajar la vista a su altura y enrasar gota a gota).
**Qué tiene que aprender:**
- **Balanza analítica ±0,1 mg** (compensación electromagnética) vs **técnica ±1 mg**. Calibración con masas patrón **clase E2 (OIML R111)**. **Pesada directa** vs **por diferencia** (higroscópicas, volátiles, corrosivas). Condiciones: **18–25 °C con variación < 1 °C/h**, **HR 45–60 %**, sin vibraciones; **2–4 h de termalización**; usar **pinzas**; recipientes a temperatura ambiente; corrección por flotabilidad del aire.
- **Material volumétrico (clase A, ISO 1042):** matraz aforado (contener; **100 mL ±0,1 mL; 250 mL ±0,15 mL**), pipeta aforada (**25 mL ±0,03 mL**; 10 mL ±0,02 mL), pipeta graduada, micropipeta, **bureta (25 mL ±0,05 mL)**, probeta (aproximada). **Clase A ≈ mitad de tolerancia que la B**. Calibración a **20 °C**.
- **Técnicas:** menisco cóncavo → leer la **parte inferior**, con el ojo a su altura (paralaje); enrase gota a gota; **nunca pipetear con la boca** (propipeta); pipeta vertical, punta contra la pared a ~45°, **no soplar** el resto de una pipeta aforada; bureta sin burbujas y enrasada a 0,00. Agua a 20 °C: **0,998203 g/mL**.
- **Errores:** **sistemáticos** (afectan a la exactitud; se detectan con materiales de referencia certificados) y **aleatorios** (afectan a la precisión; desviación estándar). **CV = s/x̄ · 100**. Normal: **68 % en ±1s, 95 % en ±2s, 99,7 % en ±3s**. Test t (medias), test F (varianzas), propagación de incertidumbres, gráficos de control (**advertencia 2s, control 3s**), **z-score = (x − X)/σ**.

#### M3.5 — «Manos a la Obra» · Preparación de disoluciones (5, 5.1–5.4) · **18 preguntas**
**Mecánica:** Fabricar paso a paso (ordenar y ejecutar la secuencia completa con el material correcto) + Revisar documentos (rellenar el registro del PON y detectar el paso que falta).
**Qué tiene que aprender:**
- **Desde sólido:** calcular → pesar (por diferencia) → disolver en **20–30 % del volumen final** → **transferencia cuantitativa** (varios arrastres) → esperar a temperatura ambiente → **enrasar gota a gota** → **homogeneizar con al menos 20 inversiones** → comprobar que no hay turbidez → documentar.
- **Por dilución:** C₁V₁ = C₂V₂; volúmenes < 1 mL dan errores relativos altos; enjuagar la pipeta con la disolución madre; llenar con agua hasta ~80 % y enrasar al final; diluciones seriadas si el factor supera 1:100. **Orden de adición: ver Expediente 1.**
- **Material y reactivos:** clase A vs B; **test de mojado** (película uniforme = limpio; gotas = sucio); **grado analítico (PA) > 99,5 %**; certificado de análisis; caducidad y conservación (desecador, frasco ámbar, cierre hermético); **agua < 5 µS/cm**; compatibilidad (vidrio común no con álcalis concentrados).
- **PON:** objetivo, alcance, materiales, pasos, criterios de aceptación; código y **control de versiones**; **puntos críticos de control**; registros (operador, fecha, lote, condiciones, desviaciones); etiquetado; auditorías internas; formación.

#### M3.6 — «La Bureta» · Valoración de disoluciones (6, 6.1–6.3) · **18 preguntas**
**Mecánicas:** Valorar (bureta en tiempo real) + Calcular. Valoras el NaOH con un patrón primario y calculas el factor.
**Qué tiene que aprender:**
- Tipos: **ácido-base** (H⁺ + OH⁻ → H₂O), **redox** (permanganato, dicromato, yodo), **complexométricas** (**EDTA, relación 1:1** con casi todos los metales; dureza del agua). **Punto de equivalencia** (teórico) vs **punto final** (detectado) → **error de valoración**. Curvas de valoración.
- **Técnica:** bureta sin burbujas, enrasada; flujo rápido lejos del punto final y **una gota cada 2–3 segundos** cerca; **agitador magnético**; muestra en **50–100 mL** de agua.
- **Indicadores:** **fenolftaleína incolora → rosa (pH 8,2–10)**, para ácido débil con base fuerte; **rojo de metilo rojo → amarillo (pH 4,2–6,2)**, para base débil con ácido fuerte; **almidón + yodo = azul** (añadirlo cerca del final); **negro de eriocromo T** en complexometría (con tampón).
- **Cálculos:** **C_A·V_A/a = C_B·V_B/b** (1:1 → C_A·V_A = C_B·V_B); **factor f = C_real/C_teórica** (normal **0,98–1,02**); bureta ±0,05 mL → hasta 4 cifras significativas; **% pureza = masa calculada / masa de muestra × 100**; **valoración por retroceso** (exceso conocido menos lo que sobra).

#### M3.7 — «El Armario de Patrones» · Sustancias patrón (7, 7.1–7.3) · **14 preguntas**
**Mecánicas:** Colocar (aceptar o rechazar candidatos a patrón primario según sus características) + Gestionar (conservación de patrones con eventos: humedad, luz, caducidad).
**Qué tiene que aprender:**
- **Patrón primario:** **pureza > 99,9 %**, estable, **sin agua de hidratación variable**, solubilidad adecuada, **masa molar alta (> 100 g/mol, menor error de pesada)**, no muy tóxico, certificado y trazable. Ejemplos: **carbonato de sodio anhidro** (para ácidos), **ácido oxálico dihidrato** (para bases), **dicromato de potasio** (para reductores), **EDTA disódico** (para metales), **ftalato ácido de potasio (204,2 g/mol)** (para NaOH, en los ejemplos).
- **Patrón secundario:** disolución estandarizada frente a un primario; **C = (m·f)/(M·V)**; **al menos 3 valoraciones** que no difieran más de un **0,2 %** (DER < 0,1 % en alta precisión); etiqueta con concentración exacta, factor, fecha, patrón usado y analista; dura poco.
- **Conservación:** 15–25 °C (algunos **2–8 °C** o **−18 °C**); desecantes (gel de sílice); **vidrio ámbar** para fotosensibles; envases herméticos o atmósfera inerte; vidrio borosilicato en general, polietileno para bases fuertes; **sólidos primarios > 5 años**, **secundarios líquidos rara vez > 6 meses**; inspección visual (color, precipitados, cristalización).

#### M3.8 — «Seguridad Ante Todo» · Calidad, salud laboral y medio ambiente (8, 8.1–8.3) · **14 preguntas**
**Mecánicas:** Fabricar (vestuario de EPI según el reactivo) + Colocar (pictogramas, frases H/P y secciones de la FDS) + Colocar (cada residuo a su contenedor).
**Qué tiene que aprender:**
- **EPI:** **gafas panorámicas con protección lateral**; guantes de **nitrilo** (disolventes, ácidos diluidos) y **neopreno** (bases concentradas, oxidantes); revisar microperforaciones; **bata** resistente, mangas largas, hasta la rodilla; calzado cerrado y antideslizante; inspección, almacenamiento y limpieza.
- **FDS y GHS:** pictogramas (llama = inflamable, calavera = toxicidad aguda, corrosión, exclamación = irritante). Según este temario: **frases H200–299 físicas, H300–399 salud**; **P100–199 generales, P200–299 prevención, P300–399 intervención**. FDS de **16 secciones**: **2 identificación de peligros**, **4 primeros auxilios**, **5 incendios**, **8 controles de exposición/EPI**. Segregar ácidos/bases, oxidantes/reductores, inflamables/comburentes. Ejemplo: **dicromato H350 (cáncer), H410 (muy tóxico acuático)**.
- **Residuos:** **halogenados** aparte de **no halogenados**; ácidos y bases: **diluir y neutralizar poco a poco** controlando T y pH; **metales pesados** (Hg, Pb, Cd, Cr(VI)) en contenedores separados; contenedores compatibles con **≥ 10 % de espacio libre**; etiqueta con contenido, fecha y peligro; minimizar residuos; registros para el gestor autorizado.

#### M3.9 — «Orden y Limpieza» · Orden y limpieza (9, 9.1–9.3) · **14 preguntas**
**Mecánicas:** Inspeccionar (preparar el área: encontrar lo que falla antes de empezar) + Gestionar (lavar material eligiendo el método según el residuo y hacer la **prueba de la gota**) + Construir (etiqueta completa).
**Qué tiene que aprender:**
- **Área de trabajo:** superficie limpia y seca, buena luz, material verificado y calibrado, reactivos vigentes y bien etiquetados, campana funcionando, hojas de registro preparadas, contenedores de residuos listos, saber dónde están duchas, lavaojos, extintores y botiquín.
- **Lavado:** según residuo (orgánico → disolvente o detergente; inorgánico → ácido o base; proteico → enzimas o alcalino caliente); cepillo no abrasivo; la **solución crómica** funciona pero es peligrosa (alternativas: permanganato, detergentes enzimáticos); **enjuague grifo → destilada → ultrapura**; **prueba de la gota: película uniforme = limpio**; secado al aire, en estufa o con aire filtrado; no calentar el material volumétrico; guardar invertido y en armario cerrado. Ejemplo: cal en matraces → HCl al 10 %, 30 min.
- **Etiquetado:** nombre (IUPAC o técnico, sin abreviaturas ambiguas), **concentración con unidades claras**, **fecha de preparación**, **responsable**, código único, pictogramas GHS si sigue siendo peligrosa, condiciones de conservación, etiqueta duradera, colores por tipo y **actualizar** si cambia la disolución.

#### 🏆 Pre-auditoría 3 — **15 preguntas de la UD3** → **Sello de Disoluciones**

---

### NIVEL 4 — ZONA 4: «El Lote Defectuoso» (UD4 · Definición de las reacciones químicas)

**Historia:** en la nave de reacciones, un lote de producto de limpieza salió con **poca concentración de principio activo**: un reactivo tenía **menos pureza** de la indicada, la reacción **dio más calor de lo normal** y el **rendimiento fue bajo**. Al día siguiente, mantenimiento avisa de **corrosión en los depósitos metálicos** con disoluciones ácidas. Víctor y tú investigáis.
**Mapa:** nave con reactores pequeños, un panel de "termostato del equilibrio", un calorímetro de vaso de café gigante, pilas y cubas de electrólisis, y depósitos oxidados con ánodos de zinc por instalar.

#### M4.1 — «Cuentas que Cuadran» · Lavoisier, reacciones y estequiometría (1, 1.1–1.5) · **30 preguntas**
**Mecánicas:** Ajustar (ecuaciones con contador de átomos) + Colocar (clasificar reacciones) + Calcular (pureza, limitante, rendimiento, gases, volumetría).
**Qué tiene que aprender:**
- **Lavoisier:** la masa se conserva; mismos átomos a cada lado. **Coeficientes** (cantidad) ≠ **subíndices** (identidad; no se tocan). Ajuste por **tanteo** (primero los elementos que salen en menos compuestos; H y O al final; ejemplo: combustión del metano) o **algebraico**. Prueba en sistema cerrado: Pb(NO₃)₂ + KI → precipitado amarillo y la masa no cambia.
- **Tipos:** **síntesis** (Fe + O₂), **descomposición** (CaCO₃ al calentar; H₂O₂), **sustitución simple** (el **Zn desplaza al Cu**; Zn + AgNO₃ → plata), **doble sustitución/metátesis** (precipitación; gas con carbonato), **ácido-base** (Brønsted-Lowry, protones; HCl + NaOH), **redox** (electrones).
- **Pureza:** masa pura = masa pesada × fracción de pureza (95 % → 95 g de cada 100 g); grados analítico, para síntesis y técnico. **Reactivo limitante:** pasar a moles y dividir por el coeficiente; **el menor cociente limita** (2 mol N₂ y 5 mol H₂ → 2 vs 1,67 → limita el H₂). En la industria se pone en exceso el reactivo más barato.
- **Cálculos:** **n = m/M**; **22,4 L/mol en CNPT**; **24,8 L/mol a 25 °C y 1 bar** (ver Expediente 2); **PV = nRT** (R = 0,082). **Rendimiento (%) = experimental/teórico × 100**, siempre < 100 % (reacciones secundarias, pérdidas, equilibrios, impurezas). Secuencia: ajustar → moles → limitante → relación molar → unidad pedida → rendimiento.
- **En disolución:** **n = M·V**; valoración **M_a·V_a/a = M_b·V_b/b**; dilución **M₁V₁ = M₂V₂**.

#### M4.2 — «El Termostato del Equilibrio» · Velocidad y equilibrio (2, 2.1–2.5) · **27 preguntas**
**Mecánicas:** Gestionar (cuatro vasos con Zn y HCl donde cambias superficie, concentración, temperatura y catalizador y ves el burbujeo) + Gestionar (panel de un equilibrio: subes P, T o concentración y una flecha muestra hacia dónde se desplaza) + Calcular (tabla ICE, pH, Kps).
**Qué tiene que aprender:**
- **Velocidad:** **v = −(1/a)·Δ[A]/Δt = (1/c)·Δ[C]/Δt**, en **mol·L⁻¹·s⁻¹**; media vs instantánea. **Ley de velocidad v = k[A]^m[B]^n**: los **órdenes son experimentales**, no los coeficientes; **orden 1: duplicar concentración duplica v; orden 2: la cuadruplica**; **método de velocidades iniciales**; seguimiento por espectrofotometría o conductividad.
- **Factores (teoría de colisiones, energía de activación Ea):** concentración, **temperatura (Arrhenius k = A·e^(−Ea/RT); muchas reacciones duplican v cada 10 °C)**, **superficie de contacto** (polvo más rápido que bloque), **catalizadores** (bajan Ea; homogéneos, heterogéneos, **enzimas**). Ejemplo: Zn + HCl con unas gotas de CuSO₄.
- **Equilibrio dinámico**; **K_c = [C]^c[D]^d / [A]^a[B]^b**; **K_c ≫ 1 predominan productos**; **K_c solo depende de la temperatura**; **K_p = K_c(RT)^Δn** (si Δn = 0, iguales); **tabla ICE**; aproximación de x pequeña (< 5 %).
- **Le Chatelier:** añadir reactivo o quitar producto → hacia productos (Q < K); **la temperatura es lo único que cambia K** (exotérmica: subir T → hacia reactivos, K baja); presión → hacia **menos moles de gas** (si Δn ≠ 0); gas inerte a volumen constante no desplaza. **Haber:** exotérmica y de 4 a 2 moles; compromiso **400–500 °C, 150–300 atm, catalizador de Fe** y extracción continua de NH₃.
- **Ácido-base y solubilidad:** Brønsted-Lowry; **K_a**, **K_b**; tabla ICE; aproximación si x < 5 %; **grado de disociación α** (aumenta al diluir: **dilución de Ostwald**); pOH y pH. **K_ps**; solubilidad molar **s**; **si Q > K_ps precipita**; **efecto del ion común**; precipitación selectiva.

#### M4.3 — «El Calorímetro» · Termoquímica (3, 3.1–3.5) · **24 preguntas**
**Mecánicas:** Gestionar (calorímetro de vaso de café: mezclas, lees T máxima y calculas) + Construir (ciclos de Hess con bloques de ecuaciones que se pueden invertir y multiplicar) + Fabricar (preparar una disolución peligrosa en el orden correcto).
**Qué tiene que aprender:**
- **Sistema/entorno**; **ΔU = Q + W**; **H = U + PV**; **a presión constante ΔH = Q_p**. **Exotérmica ΔH < 0** (neutralización, combustión, NaOH en agua) · **endotérmica ΔH > 0** (NH₄NO₃ en agua, descomposición del CaCO₃). Estándar **298 K y 1 bar**. Duplicar coeficientes → duplica ΔH; **reacción inversa → mismo valor con signo contrario**; indicar estados (s), (l), (g), (ac).
- **Hess:** la entalpía es **función de estado**; invertir (cambia signo), multiplicar, sumar. **ΔH_f° de los elementos en estado estándar = 0**; **ΔH° = Σ ΔH_f°(productos) − Σ ΔH_f°(reactivos)**; **ΔH_f°(NH₃) = −46,1 kJ/mol**.
- **Calorimetría:** **Q = m·c_e·ΔT** + capacidad del calorímetro (**Q_total = m·c_e·ΔT + C_cal·ΔT**); **vaso de café** (sencillo, no adiabático) vs **bomba** (combustión a volumen constante → ΔU; **ΔH = ΔU + Δn·R·T**). **Neutralización ácido fuerte + base fuerte ≈ −57,3 kJ/mol**; **c_e ≈ 4,18 J/g·°C**.
- **Calor de disolución:** **H₂SO₄ ≈ −95 kJ/mol → siempre el ácido sobre el agua, despacio y agitando**; **NaOH ≈ −44,5 kJ/mol** (vidrio borosilicato, campana, EPI; ejemplo 22 → 58 °C); **NaCl ≈ +3,9 kJ/mol (casi atérmica)**; **NH₄NO₃ ≈ +25,7 kJ/mol (bolsas de frío)**. Consultar la FDS antes.
- **Industria:** **fuga térmica (thermal runaway)**; **Haber ΔH° = −92,4 kJ/mol**; **SO₂ → SO₃ ΔH° = −197,8 kJ/mol** con V₂O₅ a **400–600 °C** (lechos con enfriamiento intermedio); **reformado de metano ΔH° = +206,1 kJ/mol a 800–900 °C**; **Q̇ = ΔH·ṅ**; recuperación de calor; análisis pinch; alivio de presión, inhibidores, parada de emergencia.

#### M4.4 — «Pilas, Cubas y Óxido» · Electroquímica (4, 4.1–4.5) · **24 preguntas**
**Mecánicas:** Ajustar (semirreacciones redox con contador de electrones) + Fabricar (montar una pila de Daniell y una cuba de electrólisis; el voltímetro marca si está bien) + Inspeccionar (depósitos corroídos: elegir protección) + Colocar (almacén de oxidantes).
**Qué tiene que aprender:**
- **Número de oxidación**; **se oxida** quien pierde electrones (sube n.o.) = **reductor**; **se reduce** quien gana (baja n.o.) = **oxidante**. MnO₄⁻: **Mn(VII) → Mn(II)**, oxidante. **Ion-electrón:** **medio ácido** (H₂O para O, H⁺ para H) y **medio básico** (OH⁻). Base de las permanganimetrías y yodometrías.
- **Pila galvánica** (química → eléctrica, espontánea): **ánodo = oxidación**, **cátodo = reducción**, **puente salino** (KCl en agar). **E°pila = E°cátodo − E°ánodo**; **ESH = 0,000 V**; **espontánea si E > 0**. **Daniell: Zn ánodo, Cu cátodo, 1,10 V**. **Nernst: E = E° − (RT/nF)·ln Q**; a 25 °C **E = E° − (0,0592/n)·log Q**; **F = 96 485 C/mol**.
- **Electrólisis** (fuerza una reacción no espontánea): **cátodo = polo negativo = reducción**; **ánodo = polo positivo = oxidación**. **Faraday: m = M·I·t/(n·F)** (I·t = carga en C). Agua (con H₂SO₄ o NaOH): **H₂ en el cátodo y O₂ en el ánodo, 2:1**. CuSO₄ con electrodos de Cu; galvanoplastia.
- **Corrosión:** micropares galvánicos; herrumbre **Fe₂O₃·nH₂O**; el **NaCl la acelera**. Protección: **recubrimientos** (pintura, **galvanizado = zinc**, cromado; si se rayan y son más nobles, peor), **protección catódica** (**ánodo de sacrificio de Zn o Mg**, o **corriente impresa**) y **aleaciones** (**inoxidable ≥ 10,5 % Cr**, capa pasivante Cr₂O₃). Combinar métodos.
- **Riesgos:** **KMnO₄** con orgánicos (fuego, explosión); **K₂Cr₂O₇** tóxico, cancerígeno, **SVHC** en REACH; **H₂O₂ > 30 %** corrosivo y puede descomponerse explosivamente; **H₂ explosivo entre 4 % y 75 %**; **Cl₂ VLA-EC = 1 ppm**; todo en **vitrina**. Oxidantes **separados** de combustibles, reductores y ácidos; derrame de permanganato con **arena seca (nunca serrín)**; **KMnO₄ + H₂SO₄ concentrado → Mn₂O₇ explosivo**; **Cr(VI) se reduce a Cr(III)** antes de gestionarlo; baños de metales pesados **nunca al desagüe**. Ejemplo de frases: KMnO₄ H271, H302, H319.

#### 🏆 Pre-auditoría 4 — **15 preguntas de la UD4** (al menos 5 de cálculo) → **Sello de Reacciones**

---

### NIVEL 5 — ZONA 5: «La Sala de Control» (UD5 · Caracterización de los procesos de producción química)

**Historia:** antes de la ampliación hay que revisar la documentación de un proceso: un **BFD**, un **PFD** y un **P&ID sin leyenda completa**. Hay que identificar equipos, seguir corrientes, interpretar lazos de control y valorar si el **intercambiador entre la salida del reactor y la alimentación** aprovecha bien el calor. Ramón e Iris te guían por la planta.
**Mapa:** sala de control con pantallas retro y planos en las paredes; fuera, la planta de proceso con reactores, columnas de destilación, intercambiadores, bombas y compresores que se pueden inspeccionar.

#### M5.1 — «Del Matraz a la Planta» · Química de laboratorio vs industrial (1, 1.1–1.5) · **28 preguntas**
**Mecánicas:** Colocar (clasificar productos y empresas por sector; ordenar la cadena de valor) + Calcular (factor E y economía atómica) + Emparejar (normas ↔ qué regulan).
**Qué tiene que aprender:**
- **Laboratorio vs industria:** escala (gramos vs toneladas), **costes** (materias primas **hasta el 80 %**), **planta piloto**, **transferencia de calor** (menos superficie por volumen → puntos calientes), **mezcla** (zonas muertas), normativa (**Seveso**). Haber en la industria: hasta 300 atm y 500 °C con reciclado.
- **Sectores:** **química básica** (gran volumen, continuo, poco valor por kg, junto a puertos), **petroquímica** (etileno, propileno, benceno; depende del crudo), **química fina** (alta pureza y valor, I+D), **farmacéutica** (**BPF/GMP**, trazabilidad por lote), **agroquímica** (fertilizantes vía Haber; plaguicidas = química fina). **4,7 billones € en 2022; China 44 %, UE 15 %, EE. UU. 13 %**; en España **2.º sector industrial, > 70 000 M€, > 200 000 empleos** (Cataluña, País Vasco, Aragón, C. Valenciana). Cadena de valor vertical.
- **Productos básicos:** **H₂SO₄ > 250 Mt** (proceso de contacto; **60 % fertilizantes fosfatados**); **NH₃ ~185 Mt** (Haber; **80 % fertilizantes**); **Cl₂ > 70 Mt** y **NaOH** (cloro-álcali: **1,1 t de NaOH y 28 kg de H₂ por t de Cl₂**); **etileno** (ver Expediente 4) y **propileno ~130 Mt**. Son **intermedios**. Riesgos de cada uno (H₂SO₄ corrosivo y exotérmico con agua; NH₃ tóxico; Cl₂ tóxico; NaOH quemaduras; etileno y propileno extremadamente inflamables).
- **Química verde:** desde los 90; **12 principios de Anastas y Warner (1998)**, guía y **no ley**. **Factor E (Sheldon) = kg residuos / kg producto** (básica 1–5, fina 25–100, farmacéutica > 100). **Economía atómica (Trost) = M producto / Σ M reactivos × 100** (adición = 100 %). **Ibuprofeno: 6 pasos y 40 % → 3 pasos y 77 %**. **CO₂ supercrítico** (descafeinado).
- **Normativa:** **Seveso III (Directiva 2012/18/UE; RD 840/2015**; accidente de **1976**, dioxinas): **nivel inferior** = política de prevención; **nivel superior** = además informe de seguridad, planes de emergencia interior y exterior e inspecciones. **REACH (CE 1907/2006)**, **ECHA**, CMR y persistentes/bioacumulables; la carga de demostrar la seguridad pasa a las empresas. **DEI (Directiva 2010/75/UE)**, **MTD/BAT**, **BREF**. **ISO 14001** (ambiental, voluntaria), **ISO 45001** (sustituye a **OHSAS 18001 en 2018**), **ISO 9001**, **SGI**, **ENAC**. Análisis de riesgos: **HAZOP, FTA, FMEA**.

#### M5.2 — «Las Grandes Recetas» · Procesos de fabricación (2, 2.1–2.5) · **30 preguntas**
**Mecánicas:** Gestionar (simulador de cada proceso: ajustar T, P y catalizador y ver conversión y velocidad; el de Haber incluye reciclado y purga) + Fabricar (síntesis de laboratorio: jabón, aspirina, nylon) + Calcular (rendimiento).
**Qué tiene que aprender:**
- **Contacto (H₂SO₄):** SO₂ de azufre, piritas (FeS₂) o gases de fundición → **2SO₂ + O₂ ⇌ 2SO₃ (ΔH = −197 kJ/mol)** → absorción. Catalizador **V₂O₅** (con K, sobre sílice), útil **400–600 °C**, operación **450–550 °C**; se trabaja a **presión atmosférica** (comprimir no compensa). **Doble absorción → > 99,5 %**. El SO₃ se absorbe en **H₂SO₄ al 98–99 % → óleum (H₂S₂O₇)**, **nunca directamente en agua** (niebla ácida); torres con relleno en contracorriente. Sustituyó a las cámaras de plomo.
- **Haber-Bosch (NH₃):** **N₂ + 3H₂ ⇌ 2NH₃ (ΔH = −92 kJ/mol)**; triple enlace N₂ **945 kJ/mol**; catalizador **Fe + Al₂O₃ (estructura) + K₂O (promotor)**; **400–500 °C y 150–300 bar**; **15–25 % de conversión por paso** (450 °C, 200 bar) → condensar el NH₃ y **reciclar** → **> 95 %**; H₂ del **reformado de gas natural + desplazamiento del agua**; N₂ del aire; ligero exceso de H₂; **28–35 GJ/t** (1–2 % de la energía mundial); **purga** de argón y metano. Si sube la T: menos conversión y **sinterización** del catalizador.
- **Cloro-álcali:** **ánodo: 2Cl⁻ → Cl₂ + 2e⁻**; **cátodo: 2H₂O + 2e⁻ → H₂ + 2OH⁻**; si se mezclan Cl₂ y NaOH sale **NaClO**. **Membrana** (perfluorosulfonato, solo pasa Na⁺; **NaOH 30–35 %**; la predominante) · **diafragma** (amianto; NaOH con NaCl) · **mercurio** (prohibida; **últimas de la UE cerradas en 2017**). Cl₂: **35 % para VCM/PVC**, 20 % isocianatos y policarbonatos, potabilización. NaOH: papel (**kraft**), jabones, aluminio (**Bayer**). **Salmuera muy pura** (Ca, Mg y sulfatos dañan la membrana).
- **Petroquímica:** destilación del crudo: **GLP < 40 °C, naftas 40–200, queroseno 150–250, gasóleo 200–350, residuo > 350 °C**. **Steam cracking 750–900 °C** con vapor, milisegundos → etileno y propileno. **FCC 500–550 °C** con **zeolita**, coque, **regenerador**. **Reformado catalítico 480–530 °C, 10–35 bar, Pt-Re/alúmina → BTX** y **H₂ muy puro**. Benceno → estireno, ciclohexano (nylon), cumeno (fenol, acetona); tolueno → **TDI**; p-xileno → ácido tereftálico → **PET**. **Tres niveles** de productos.
- **Laboratorio:** **saponificación** (triglicérido + 3NaOH → 3 jabón + glicerol; 20–30 min; separar con salmuera); **aspirina** (ácido salicílico + anhídrido acético con H₃PO₄; recristalización etanol/agua; **punto de fusión 135–136 °C**); **nylon-6,6 interfacial**. **Rendimiento = obtenida/teórica × 100**; laboratorio por lotes **< 70–80 %** vs industria continua **> 95 %**. Errores: añadir NaOH de golpe, filtrar en caliente.

#### M5.3 — «Planos sin Leyenda» · Diagramas de flujo y simbología (3, 3.1–3.5) · **30 preguntas**
**Mecánica:** Trazar diagrama (la principal de la zona): identificar equipos por su símbolo, poner códigos, descifrar instrumentos, seguir corrientes y montar un BFD → PFD sencillo (jabón).
**Qué tiene que aprender:**
- **BFD** (bloques y flechas; viabilidad; para no especialistas) · **PFD** (equipos principales, corrientes numeradas con **T, P, caudal y composición**, lazos principales; **ingeniería básica**; balances) · **P&ID** (todas las tuberías, válvulas, instrumentos y lazos; **ingeniería de detalle**, construcción y operación; **documento vivo**, consultarlo antes de cualquier intervención).
- **Normas:** **ISO 10628** (-1 requisitos, -2 símbolos), **ISA 5.1**, IEC 62424. Símbolos: **CSTR** cilindro con agitador; **PFR** cilindro horizontal alargado; **lecho fijo** cilindro vertical con relleno; **intercambiador** círculo con dos líneas; **columna** cilindro vertical alto; **bomba** círculo con triángulo; **compresor** parecido y mayor. **Válvulas:** manual = **dos triángulos enfrentados por el vértice**; de control = con **actuador arriba**; de seguridad = **flecha hacia arriba**; antirretorno = **flecha en el cuerpo**. **Códigos de equipos: E intercambiador, R reactor, T depósito, P bomba, C compresor, V válvula, K columna** + número de 3 cifras (R-101).
- **Instrumentación (ISA 5.1):** 1.ª letra = variable (**T, P, F caudal, L nivel, A análisis**); siguientes = función (**I indicador, C controlador, T transmisor, R registrador, A alarma, S interruptor**). **TIC-101**, **FT-203**, **PSHH-305** (interruptor de alta-alta presión). Ubicación del círculo y tipos de línea de señal **según el temario: ver Expediente 6**. **Lazo:** TE → TT (**4–20 mA**) → TIC → TCV. **SIS** independiente: PSH, TSH, **ESD**. Leer un P&ID: corrientes y equipos → lazos → seguridad.
- **Leer un PFD (6 pasos):** visión global → entradas y salidas → recorrido de cada corriente → equipos → condiciones de operación → **recirculaciones, purgas y servicios**. **Balance de materia** (en lo que entra = lo que sale, sin reacción). **Recirculación** (devuelve reactivo) vs **purga** (evita acumular inertes). Haber: gas de síntesis **1:3**. Contacto: entrada al reactor a **~420 °C**.
- **Hacer diagramas:** definir el sistema antes de dibujar; **BFD primero**, luego PFD; corrientes numeradas y tabla; **coherencia: ninguna corriente "huérfana"**; incluir **servicios** (vapor, agua de refrigeración, N₂ de inertización, aire de instrumentos); criterios de evaluación: simbología, coherencia, completitud, legibilidad y codificación.

#### M5.4 — «La Ronda de Equipos» · Equipos industriales y eficiencia (4, 4.1–4.5) · **27 preguntas**
**Mecánicas:** Colocar (elegir el equipo para cada tarea) + Gestionar (operar una bomba sin que cavite; mantener un intercambiador sin ensuciar) + Calcular (balance del intercambiador) + Gestionar (minijuego **pinch**: emparejar corrientes calientes y frías sin cruzar el punto pinch).
**Qué tiene que aprender:**
- **Reactores:** **CSTR** (continuo, mezcla perfecta, concentración = salida, velocidad más baja; líquidos, exotérmicas, polimerización en emulsión) · **PFR** (sin mezcla axial, más eficiente para conversiones altas; petroquímica, óxido de etileno, gases a alta P y T) · **lecho fijo** (catálisis heterogénea; Haber, contacto). Elegir por cinética, fases y condiciones. Lecho fluidizado (HDPE con Ziegler-Natta); PVC en tanque agitado. **Catalizador envenenado** (rodio con azufre) → **lecho de guarda de carbón activo**.
- **Separación (40–70 % del coste):** **destilación** (volatilidad; **hervidor abajo, condensador arriba, reflujo: más reflujo = más pureza y más energía**; crudo con **30–60 platos**; **azeótropos** → destilación azeotrópica o extractiva) · **absorción** (gas → líquido en **contracorriente**; SO₃ en H₂SO₄ al 98 %) · **extracción líquido-líquido** (volatilidades parecidas o **termolábiles**; coeficiente de distribución y selectividad; hexano para aceites). Se combinan.
- **Intercambiadores:** **carcasa y tubos** (el más usado; **deflectores** en zigzag) · **placas** (alto coeficiente, fácil limpieza; **< 25 bar y < 200–250 °C**) · **doble tubo** (sencillo, en contracorriente). **Balance: ṁ_c·c_p,c·(T_c,e − T_c,s) = ṁ_f·c_p,f·(T_f,s − T_f,e)**. **Integración energética: ahorro del 20–40 %**. **Ensuciamiento** (incrustaciones; tratar el agua de refrigeración, limpiezas periódicas).
- **Bombas y compresores:** **centrífugas** (rodete y voluta; caudales altos, presiones moderadas; variador de frecuencia) · **desplazamiento positivo** (pistón, membrana, engranajes, tornillo; **caudal constante**, dosificación, viscosos, alta presión; **nunca con la válvula de descarga cerrada**). **Compresores** centrífugos (grandes caudales; Haber en varias etapas con refrigeración intermedia), alternativos (presiones muy altas) y de tornillo (aire de instrumentos). **Cavitación:** presión en la succión por debajo de la **presión de vapor** → burbujas, **ruido de gravilla**, vibraciones; evitar con **NPSH disponible > NPSH requerido** (ver Expediente 7). **Bomba de reserva en paralelo**, recirculación mínima.
- **Eficiencia:** la industria química gasta **~10 % de la energía industrial**; **consumo específico (GJ/t)**; tres vías (condiciones, recuperar calor, mejorar equipos); 2.ª ley de la termodinámica. **Pinch:** curvas compuestas; **3 reglas** (no pasar calor a través del pinch; no calentar por debajo; no enfriar por encima); **ΔT_min** = compromiso entre ahorro y coste de intercambiadores. Haber: **~60 GJ/t en los 60 → 28–32 GJ/t hoy**. **Cogeneración**.

#### 🏆 Pre-auditoría 5 — **15 preguntas de la UD5** → **Sello de Proceso**

---

### JEFE FINAL — «Reactor R-101» (UD1–UD5)

Con los 5 sellos se abre la torre del reactor. Se descubre la causa del incidente uniendo las pistas: **un reactivo con menos pureza** (UD4) hizo recalcular mal la carga, el **intercambiador estaba ensuciado** (UD5) y la **bomba de refrigeración cavitaba** (UD5), así que el calor de una reacción **exotérmica** (UD4) no se evacuaba. Ahora el R-101 vuelve a calentarse y hay que **estabilizarlo**.

**Mecánica del combate:** en lugar de barra de vida, una **barra de temperatura del reactor**. Cada acierto **enfría** el reactor; cada fallo lo **calienta**. Si llega a la zona roja: *GAME OVER — Fuga térmica* (se repite la fase).

| Fase | Contenido | Mecánica |
|---|---|---|
| 1. "¿Qué hay dentro?" | UD1 + UD2 | 10 preguntas con barra de temperatura |
| 2. "Recalcular la carga" | UD3 + UD4 | 10 preguntas, **la mitad de cálculo**, con calculadora del juego |
| 3. Inspección final de Montero | Todas, por peso | **Modo examen: 60 min, sin pistas** |

Victoria → la planta arranca entera (todas las luces y chimeneas), créditos y desbloqueo de **Auditoría infinita**.

---

## 7. Misiones secundarias

| Misión | Qué hace | Por qué |
|---|---|---|
| **«Expedientes Contradictorios»** | Nuria guarda una carpeta con los datos del temario que **no cuadran** (lista de abajo) | Daniel debe **preguntar al profesor** cuál vale en el examen. El juego lo recuerda hasta que lo marque como resuelto |
| **«Fórmulas de Oro»** | Cada fórmula clave es una moneda de oro que se gana al **acertar 3 veces seguidas** un cálculo que la usa | Es lo más preguntable de esta asignatura |
| **«Cifras de Oro»** | Igual, con los números clave (lista abajo) | Los test preguntan muchas cifras |
| **«Paneles de la Explanada»** | Leer todos los paneles del mapa | Repaso pasivo |
| **«Racha del Turno de Noche»** | Recompensas a los 3, 7, 14 y 30 días seguidos | Hábito diario |

### 7.1 Expedientes Contradictorios (datos que no cuadran en el temario)
1. **Orden al diluir.** La UD3 (5.2) dice que se añade el disolvente al soluto, "agua sobre la disolución concentrada". La UD4 (3.4) dice que **siempre se añade el ácido sobre el agua, nunca al revés**. → **El juego enseña "ácido sobre agua"**, que es la norma de seguridad, y marca la frase de la UD3 como dudosa. **Preguntar al profesor.**
2. **Volumen molar a 25 °C.** UD1 (1.3): **≈24,5 L/mol** (presión atmosférica, 1 atm). UD4 (1.4): **24,8 L/mol** (25 °C y **1 bar**). Las dos son correctas para presiones distintas (1 atm vs 1 bar). En CNPT (0 °C, 1 atm) siempre **22,4 L/mol**.
3. **Energía del enlace C–C.** UD2 (1.3): **348 kJ/mol**; UD2 (3.1): **346 kJ/mol**.
4. **Producción de etileno.** UD5 (1.3): **> 200 Mt/año**; UD5 (2.4): **> 180 Mt/año**.
5. **Presión del proceso Haber.** Unas veces **150–300 atm** (UD4 2.4, UD5 1.3) y otras **150–300 bar** (UD5 2.2 y 4.1). Valores casi iguales; el juego usa lo que diga cada apartado.
6. **Símbolos de ubicación de instrumentos en el P&ID (UD5 3.3).** El temario dice: círculo **con línea horizontal = campo**; **sin línea = panel local**; **línea discontinua = DCS/sala de control**; y señales: **continua = eléctrica, discontinua = neumática, de puntos = bus de campo**. En la norma ISA 5.1 real esto se representa de otra forma. → **Para el examen se enseña lo del temario.** Preguntar si el profesor lo da por bueno.
7. **Ejemplo de cavitación (UD5 4.4).** El texto dice que subir la temperatura de la salmuera "ha reducido la presión de vapor". En realidad, **al subir la temperatura la presión de vapor aumenta**, y por eso baja el NPSH disponible y aparece la cavitación. → El juego enseña la versión correcta y la conclusión del temario (más temperatura → cavitación).
8. **Hibridación sp (UD2 1.2).** El texto dice que la geometría lineal sp aparece en triples enlaces "y en algunos compuestos aromáticos". Los aromáticos como el benceno son **sp²**. → El juego enseña **sp = triple enlace**.
9. **Valor de R.** **0,082** atm·L/(mol·K) en UD1 y UD4; **0,0821** en UD3 (presión osmótica). Son el mismo valor con distinto redondeo.
10. **Ligando NH₃ en los complejos (UD1 6.4).** El temario lo llama **«amino»** (p. ej. hexaaminocobalto(III)). La IUPAC usa **«ammino»** (con dos m) para el NH₃ ligando; «amino» es el grupo –NH₂. → **Para el examen se enseña la versión del temario («amino»).** Preguntar al profesor si acepta las dos.
11. **Basicidad de las aminas (UD2 4.2).** El temario dice que las **primarias** son más básicas que las secundarias y las terciarias. En disolución acuosa real el orden no es tan simple (suele ser secundaria ≳ primaria > terciaria). → **Para el examen se enseña la versión del temario (primaria > secundaria > terciaria).** Las alifáticas tienen pKb 3–4 y la anilina (aromática) es mucho menos básica (pKb ≈ 9). Preguntar al profesor.
12. **«Parabenos halogenados» (UD2 4.1 y 4.4).** El temario cita los **parabenos** como ejemplo de conservantes con enlaces C–halógeno, y también como **ésteres** de ácidos aromáticos. Los parabenos reales son **ésteres del ácido p-hidroxibenzoico** y no llevan halógenos. → **Para el examen se enseña lo del temario: parabenos = ésteres con efectos biológicos moderados y sensibilización; los enlaces C–Cl, C–Br y C–I pierden fortaleza y ganan reactividad en ese orden (C–I el más lábil).** Preguntar al profesor.
13. **Polaridad del enlace C–S (UD2 4.1).** El temario habla de «polaridad moderada» en los tioles. Con las electronegatividades habituales (C 2,5; S 2,6) el enlace C–S es casi apolar. → **Para el examen se enseña la versión del temario («polaridad moderada»); lo que importa del C–S es su carácter redox y los puentes disulfuro.** Preguntar al profesor.

### 7.2 Fórmulas de Oro (mínimo; Claude Code completa con los PDF)
n = m/M · n = N/N_A · PV = nRT · P₁V₁ = P₂V₂ · V₁/T₁ = V₂/T₂ · P₁V₁/T₁ = P₂V₂/T₂ · Pᵢ = Xᵢ·P_total · % composición · M = n/V · m = M·V·Mr · m (molal) = n/kg · N = M·z · M = %m/m·ρ·10/Mr · C₁V₁ = C₂V₂ · C_f de mezclas · ΔT_f = K_f·m · ΔT_b = K_b·m · π = MRT · P = P₀·X · pH = −log[H⁺] · pH + pOH = 14 · K_w · Henderson-Hasselbalch · K_a = α²c/(1−α) · C_A·V_A/a = C_B·V_B/b · f = C_real/C_teórica · rendimiento % · cociente limitante n/coef · v = k[A]^m[B]^n · Arrhenius · K_c · K_p = K_c(RT)^Δn · ΔU = Q + W · ΔH = Q_p · Hess con ΔH_f · Q = m·c_e·ΔT · ΔH = ΔU + Δn·R·T · E°pila = E°cát − E°án · Nernst · m = M·I·t/(n·F) · factor E · economía atómica · Q̇ = ΔH·ṅ · balance de intercambiador · CV · z-score.

### 7.3 Cifras de Oro (mínimo; Claude Code completa con los PDF)
6,022 × 10²³ · 22,4 / 24,5 / 24,8 L/mol · R 0,082 / 8,314 / 62,4 · aire 78,1 / 20,9 / 0,9 % · s 2, p 6, d 10, f 14 · 109,5° / 120° / 180° · 1,54 / 1,34 / 1,20 Å · 346 / 602 / 835 kJ/mol · 0,4 y 1,7 · F = 4,0 · Na⁺ 102, K⁺ 138, Mg²⁺ 72, Ca²⁺ 100 pm · K_w = 1,0 × 10⁻¹⁴ · tampones 4,00 / 7,00 / 9,21 · fenolftaleína 8,2–10 · rojo de metilo 4,2–6,2 · ±0,1 mg / ±1 mg · 18–25 °C, < 1 °C/h, HR 45–60 %, 2–4 h · 20 inversiones · < 5 µS/cm · 0,998203 g/mL · 2 %/°C · > 99,9 % · 0,98–1,02 · 0,2 % · > 5 años / < 6 meses · ≥ 10 % de espacio libre · c_e 4,18 · −57,3 · −95 · −44,5 · +3,9 · +25,7 kJ/mol · −46,1 / −92,4 / −197,8 / +206,1 kJ/mol · 1,10 V · 96 485 C/mol · 0,0592 · 10,5 % Cr · H₂ 4–75 % · Cl₂ 1 ppm · 250 / 185 / 70 / 130 Mt · 1,1 t + 28 kg · 400–600 y 450–550 °C · 99,5 % · 98–99 % · 945 kJ/mol · 15–25 % y > 95 % · 28–35 GJ/t · 30–35 % NaOH · 2017 · 750–900 / 500–550 / 480–530 °C · 135–136 °C · factor E 1–5 / 25–100 / > 100 · 40 → 77 % · 1976 · 1998 · 2018 · 4,7 billones €; 44 / 15 / 13 % · 40–70 % · 30–60 platos · 25 bar y 200–250 °C · 20–40 % · ~10 % · 60 → 28–32 GJ/t · 4–20 mA.

---

## 8. Plan de estudio con el juego (del 6 de diciembre al 15 de enero)

> **Química Aplicada es el primer examen del día (16:00).** Ese día hay otros 5 exámenes. A la vez, Daniel sigue haciendo el Turno de noche de *Almacén en Crisis*.

| Semana | Fechas | Construir (Claude Code) | Jugar / estudiar |
|---|---|---|---|
| 1 | 6–12 dic | Fases 1, 2 y 3 (motor adaptado + Zonas 1 y 2) | Zona 1 en cuanto esté + Turno de noche de *Almacén* |
| 2 | 13–19 dic | Fases 4 y 5 (Zonas 3, 4 y 5 + reactor) | Zonas 2 y 3 (la UD3 es la más grande) + Turno de noche de los dos juegos |
| 3 | 20–26 dic | Fase 6 (pulido) | Zonas 4 y 5 + **Laboratorio de cálculo** 10 min/día |
| 4 | 27 dic–2 ene | — | Turno de noche de los dos juegos (~25 min/día) + 1 pre-auditoría al día de la unidad más floja |
| 5 | 3–9 ene | — | Turno de noche + **Auditoría final** completa 2 veces + entrenar apartados en rojo |
| 6 | 10–14 ene | — | Turno de noche (intervalos acortados) + 2 Auditorías finales + **Fórmulas y Cifras de Oro** |
| — | 15 ene | — | Por la mañana: Turno de noche ligero (10 min). Nada nuevo |

**Meta para ir al examen:** **≥ 80 %** en dos Auditorías finales seguidas, **≥ 70 % en preguntas de cálculo** y ningún apartado en rojo.

---

## 9. Arquitectura técnica (para Claude Code)

- **Tecnología:** **Phaser 4 (última versión estable) + TypeScript + Vite**, como el Cartucho 01. Web estática instalable y sin conexión (**PWA**) para ordenador y móvil.
- **Proyecto nuevo:** `C:\Users\Usuario\Documents\Vizka\Reaccion en Cadena`, copiando el motor de `Almacen en Crisis` (sin su contenido). **No tocar** la carpeta del Cartucho 01.
- **Estructura:**
```
/src
  /engine          ← motor genérico copiado del Cartucho 01 + mecánicas nuevas
    scenes/        Arranque, Titulo, Mundo, Dialogo, Pregunta, Combate, Practica, Minijuego*, Ficha, Manual, TurnoNoche, Opciones, Tienda
    systems/       srs.ts, save.ts, stats.ts, audio.ts, musica.ts, input.ts, opciones.ts, fechas.ts
    minigames/     Colocar, Inspeccionar, RevisarDoc, Fabricar, Gestionar, Emparejar
                   + NUEVOS: Calcular, Construir, Ajustar, Valorar, TrazarDiagrama
  /art             ← generadores de sprites y tiles (añadir tiles industriales: tuberías, depósitos, columnas, reactores)
/content
  /quimica
    config.json      asignatura, fecha y hora del examen, nº preguntas, pesos por UD
    preguntas.json   banco (formato 4.1)
    practicas.json   conceptos del bucle VER→PROBAR→…→DEMOSTRAR
    niveles.json     zonas, misiones, apartados de cada misión
    dialogos.json
    formulas.json    Fórmulas de Oro (con su ficha)
    cifras.json      Cifras de Oro
    expedientes.json Expedientes Contradictorios
    mapas/
    minijuegos/      datos de cada minijuego (problemas, moléculas, diagramas, ecuaciones…)
/tests
/docs
  GDD.md                  ← este documento
  cambios-motor.md        ← mejoras del motor para llevarlas luego al Cartucho 01
```
- **Mecánicas nuevas genéricas:** `Calcular`, `Construir`, `Ajustar`, `Valorar` y `TrazarDiagrama` leen sus datos de `content/` y no saben nada de química. Ejemplo: `Ajustar` recibe una lista de especies con su composición y comprueba el balance; `Calcular` recibe la fórmula como expresión, los datos con unidades y las conversiones permitidas.
- **Calculadora del juego:** operaciones básicas, potencias de 10, log y ln, con estilo retro.
- **Validador** (`npm run validar`): 4 opciones y una correcta; explicación; sin IDs repetidos; **cada subapartado con ≥ 4 preguntas y cada introducción de bloque con ≥ 2**; reparto por unidad según 4.1; **≥ 25 % de cálculo en UD1, UD3 y UD4**; preguntas de cálculo con `formula`; nada se pregunta sin concepto de práctica asociado.
- **Registro de eventos** y botón para **exportar CSV** (igual que el Cartucho 01).
- **Accesibilidad:** texto grande, alto contraste, sin límite de tiempo fuera del modo examen, teclado y pantalla táctil.
- **Rendimiento:** fluido en un Android de gama media.

---

## 10. Pensado para venderlo después

1. **Marca Vizka:** misma pantalla de arranque, colores y estilo de interfaz que el Cartucho 01.
2. **El motor crece con cada cartucho.** Las 5 mecánicas nuevas sirven para cualquier asignatura con cálculos, nomenclatura o diagramas (química, física, farmacia, ingeniería). Anotar cada mejora en `docs/cambios-motor.md` para pasarla al Cartucho 01.
3. **Proceso de contenido repetible:** PDF → índice → datos clave por apartado → preguntas con IA → revisión humana → validador. Documentarlo en `docs/pipeline-contenido.md`.
4. **Datos = argumento de venta:** CSV de eventos, horas de estudio, curva de aciertos y nota predicha frente a nota real.
5. **Legal:** el temario es de CESUR → no incluir sus PDF ni copiar sus textos; preguntas con palabras propias; repositorio privado; RGPD si hay datos de alumnos. El **motor es de Daniel** y se comercializa como **Vizka**.
6. **Nada de terceros** sin licencia libre comprobada (MIT, CC0), anotado en `CREDITS.md`.

---

## 11. Fases de construcción (Claude Code)

| Fase | Entregable | Criterio para terminarla |
|---|---|---|
| **1. Motor adaptado** | Proyecto nuevo con el motor copiado; pantalla de arranque VIZKA con «Cartucho 02»; título; explanada caminable con tiles industriales; diálogos; Ficha y Manual; Turno de noche; **las 5 mecánicas nuevas funcionando con 1 ejemplo cada una** | Se camina, se habla con el Dr. Ferrer y se prueba cada mecánica nueva. Tests en verde. ZIP hecho |
| **2. Zona 1 completa** | M1.1–M1.7 con bucle, minijuegos y **126 preguntas UD1** + pre-auditoría | Validador OK en todos los subapartados de la UD1. Daniel la juega entera |
| **3. Zona 2 completa** | M2.1–M2.5 + **120 preguntas UD2** | Ídem |
| **4. Zona 3 completa** | M3.1–M3.9 + **158 preguntas UD3** (incluye el minijuego Valorar) | Ídem |
| **5. Zonas 4, 5 y reactor** | M4.1–M4.4 + M5.1–M5.4 + **220 preguntas** + combate R-101 + Auditoría final + misiones secundarias | Simulacro de 60 min y nota predicha |
| **6. Pulido** | Música, efectos, PWA, exportar/importar partida, exportar CSV, texto grande y alto contraste | Instalable en el móvil y jugable sin conexión |

**Prioridad si falta tiempo:** preguntas + práctica de cada concepto + Turno de noche + Auditoría final **>** minijuegos elaborados **>** gráficos y música. Pero **nunca** preguntas sin práctica previa.

---

## 12. Cosas que Daniel tiene que aportar

- [ ] Copiar los 5 PDF a `Documents\Vizka\PDF temario\1249 Quimica Aplicada\`.
- [ ] Autoevaluaciones o tests del campus de Química Aplicada (si los hay).
- [ ] Cuántas preguntas tiene el examen real, si restan los fallos y **si se permite calculadora**.
- [ ] Respuesta del profesor a los Expedientes Contradictorios (sobre todo el 1 y el 6).
- [ ] Probar cada fase y decir qué se entiende mal o qué aburre.
