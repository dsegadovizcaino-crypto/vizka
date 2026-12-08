# GDD — «Lote Retenido» · Cartucho 03 · VIZKA

- **Asignatura:** 1251 Pruebas Fisicoquímicas (FP Operaciones de Laboratorio, CESUR).
- **Examen:** viernes 15/01/2027, 17:00, CESUR Málaga Teatinos. Es tipo test, justo después del de Química Aplicada.
- **Versión LITE:** usa el mismo motor que «Reacción en Cadena» (Cartucho 02) y un solo mapa. El esfuerzo va a preguntas, prácticas y repaso.

---

## 0. Instrucciones para Claude Code (léelas primero)

### 0.1 Qué es
Es un clon ligero de «Reacción en Cadena». **Lo que este GDD no diga se hace igual que en el Cartucho 02**: consulta su `CLAUDE.md`, su `LEEME.md` y su `docs/GDD.md`. Si algo no está claro, pregunta a Daniel antes de inventarlo.

### 0.2 Carpetas y puertos
- **Proyecto nuevo:** `Documents\Vizka\Lote Retenido`.
- **Motor:** copia el de `Documents\Vizka\Reaccion en Cadena` sin `content/quimica`, sin `node_modules` y sin `dist`. **No modifiques nada** de `Reaccion en Cadena` ni de `Almacen en Crisis`.
- **Contenido:** va en `content/fisicoquimica/`, con los mismos archivos y el mismo formato que `content/quimica`.
- **PDF:** van en `Documents\Vizka\PDF temario\1251 Pruebas Fisicoquimicas\1251_UD01.pdf … 1251_UD06.pdf`. Si no están, búscalos en `Downloads` y **cópialos** (no los muevas). Los PDF nunca entran en el proyecto ni en el ZIP.
- **GDD:** copia este GDD a `docs/GDD.md`.
- **Puertos:** el juego va en el **5175** (el Cartucho 01 usa el 5173 y el 02 el 5174). Las pruebas, en el **5177**.
- **Guardado:** usa una clave propia, para que la partida no se mezcle con la del 01 ni la del 02.

### 0.3 Modo ahorro (obligatorio: Daniel tiene pocos tokens)
- De los PDF, lee **solo la UD de la fase que toca**.
- **No uses el navegador ni hagas capturas.** Comprueba con los tests y con `npm run validar`. Daniel lo prueba jugando.
- **No crees tiles, sprites, iconos ni música.** Reutiliza los del Cartucho 02, también los personajes con sus mismos nombres.
- La única mecánica nueva permitida es **Medir** (sección 4.2), y solo si sale barata generalizando Valorar.
- El informe al final de cada fase debe tener **15 líneas como máximo**.
- Si el presupuesto se acaba a mitad, esta es la prioridad: **preguntas > prácticas y fichas > minijuegos > jefe > pulido**.

### 0.4 Reglas heredadas (no negociables)
1. **La partida de Daniel no se toca.** Nunca borres ni edites guardados sin preguntar.
2. **ZIP al final de cada fase:** `Documents\Vizka\Lote Retenido - copia AAAA-MM-DD HHMM.zip`, sin `node_modules`, `dist` ni PDF. Guarda siempre las 3 últimas.
3. **Enseñar antes de preguntar.** No aparece ninguna pregunta que no se haya practicado antes en una práctica o en una ficha.
4. **Máximo 3 líneas de texto por cuadro.**
5. **Minijuegos desde el principio**, no al final.
6. **Test de cálculos:** toda pregunta de tipo `calculo` lleva su campo `calculo`. El validador rehace la cuenta y comprueba que ningún distractor da el mismo valor.
7. **Mínimos por apartado** (sección 6), comprobados con `npm run validar`.
8. **Opciones en orden aleatorio** en preguntas y auditorías.
9. Las contradicciones del temario se tratan como dice la **sección 7**.
10. **Al terminar cada fase:** tests, `npm run validar`, ZIP, informe y **PARAR**.

### 0.5 CLAUDE.md
Crea un `CLAUDE.md` con estas reglas, el estado de las fases (sección 12) y la tabla de misiones (sección 5).

---

## 1. Concepto
Después de estabilizar el R-101, el técnico pasa al **Laboratorio de Control de Calidad de Nexo**. Ahí hay dos problemas:
- El **lote L-1501**, de jarabe de sacarosa, está **retenido**.
- **ENAC** viene a auditar el laboratorio según la **ISO/IEC 17025**.

El laboratorio tiene **6 bancos de ensayo**, uno por UD. Cada banco plantea un caso, sacado del «caso introductorio» de su PDF. Al final, la auditora Montero revisa los 6 bancos. Si el laboratorio queda acreditado, el lote se libera.

**Bucle de aprendizaje**, igual que en el Cartucho 02:
1. **Ver:** el técnico del banco hace la primera ronda.
2. **Probar.**
3. **Fallar sin castigo:** Tubi explica el fallo.
4. **Entender:** con 3 aciertos seguidos se gana la ficha del Manual.
5. **Demostrar:** preguntas con matraces.

---

## 2. Personajes (todos reutilizados, sin sprites nuevos)

| Personaje | Rol | Lugar |
|---|---|---|
| Dr. Gael Ferrer | Jefe del laboratorio QC | Banco 1 (UD1) |
| Óscar | Caracterización de materiales | Banco 2 (UD2) |
| Ramón | Presión, temperatura y vacío | Banco 3 (UD3) |
| Bea | Disoluciones | Banco 4 (UD4) |
| Víctor | Reología: viscosidad y tensión superficial | Banco 5 (UD5) |
| Nuria | Óptica | Banco 6 (UD6) |
| Tubi | Explica los fallos, como siempre | Acompaña |
| Inspectora Montero | Ahora auditora de ENAC: pre-auditorías y jefe final | Despacho |

---

## 3. Mapa (uno solo)
- **Laboratorio QC:** una sala con los 6 bancos en dos filas y el despacho de Montero arriba.
- **Tiles:** los del laboratorio de la Zona 1 y la Zona 3 del Cartucho 02.
- **Al empezar** solo está abierto el Banco 1.
- **Al terminar la M1.1** se abren todos los bancos. El orden recomendado es del 1 al 6, pero Daniel puede ir en el orden que quiera.
- **Menú de cada banco:** Misiones, Repasar y Pre-auditoría. La pre-auditoría se desbloquea cuando están hechas todas las misiones del banco.
- **Pre-auditoría:** 15 preguntas. Con un 70 % se aprueba y se gana el **sello del banco**.

---

## 4. Mecánicas

### 4.1 Reutilizadas (sin cambios de motor)

| Mecánica | Uso en este cartucho |
|---|---|
| **Calcular** | Densidad, densidad de gases (ρ = P·M/(R·T)), ley de Ohm, calorimetría, ΔT = K·m, peso molecular, π = C·R·T, ν = C·t, τ = μ·dv/dy, caudal con r⁴, Biot, Snell, ángulo límite, corrección de °Brix, factor de dilución en NTU |
| **Construir** | Unidades y equivalencias (cP = mPa·s, cSt = mm²/s, mN/m = dyn/cm, 1 P = 0,1 Pa·s, 1 g/cm³ = 1000 kg/m³); notaciones n_D²⁰ y [α]_D²⁰ |
| **Colocar** | Clasificar residuos; conductores, semiconductores y aislantes; dia, para y ferromagnéticos; tipos de fluido; tipos de sublimación; turbidimetría o nefelometría; EPI según el riesgo |
| **Ordenar** | Procedimientos: calibrar el Abbe, picnometría, turbidez del agua, curva de calibrado, mantenimiento correctivo, ensayo con anillo de Du Noüy |
| **TrazarDiagrama** | Diagrama P-T del agua, reogramas, curva de enfriamiento, curva γ frente a log C (CMC), recorrido óptico del polarímetro y del Abbe, montaje del osmómetro |
| **Minijuegos** | Solo los tipos que ya existen |
| **Valorar / Ajustar** | No se usan en las misiones. Siguen en el Laboratorio de práctica |

### 4.2 Medir (única mecánica nueva, generalizando Valorar)
Es una sola escena con 4 modos:
- **cronometro (UD5):** el menisco baja por el capilar. Se pulsa A en la marca de arriba y A en la de abajo, y el tiempo t pasa a Calcular (ν = C·t).
- **alinear (UD6, refractómetro):**
  1. Con ↑↓ se quita la franja de color (compensador de Amici).
  2. Con ←→ se lleva el borde claro/oscuro a la cruz.
  3. Con A se lee n_D.
- **igualar (UD6, polarímetro):** se ven dos semicampos. Con ←→ se gira el analizador y se pulsa A cuando brillan igual. La lectura lleva signo.
- **meseta (UD4 crioscopía, UD3 punto de fusión):** una curva de temperatura en vivo, con subenfriamiento. Se pulsa A cuando empieza la meseta.

El fallo típico de cada modo lo explica Tubi en 3 líneas como máximo. **Si Medir sale caro, haz solo el modo cronometro** y resuelve los otros 3 con Colocar o TrazarDiagrama.

---

## 5. Bancos y misiones (una misión por cada bloque del PDF)

### Banco 1 · Ferrer · «Orden en el laboratorio»
UD1 · 100 preguntas · al menos 5 de cálculo

**Caso:** las densidades de orina varían entre turnos, el refractómetro lleva meses sin calibrar y los residuos están mezclados. Ferrer te pide un plan de mejora.

| Misión | Apartados | Preg. | Prácticas clave |
|---|---|---|---|
| M1.1 Instalaciones, equipos y materiales | 1.1–1.3 | 14 | Colocar cada zona con su T y su HR; para qué sirve cada equipo; etiquetado y almacenaje por incompatibilidades |
| M1.2 Mantenimiento y calibración | 2.1–2.3 | 13 | Ordenar tareas diarias y semanales; calibración frente a verificación; árbol de averías |
| M1.3 PRL, ambiente y residuos | 3.1–3.3 | 13 | Jerarquía de medidas preventivas; química verde; Colocar residuos (CER 16 05, incompatibilidades) |
| M1.4 Estructura y estados | 4.1–4.3 | 10 | Enlaces; hibridación (109,5° y 120°); fuerzas intermoleculares de menor a mayor |
| M1.5 Propiedades físicas | 5.1–5.3 | 10 | Expediente E2 |
| M1.6 Diagramas de fase | 6.1–6.3 | 10 | Punto triple y punto crítico; liofilización |
| M1.7 Coligativas | 7.1–7.3 | 10 | Kc del agua = 1,86; crioscopía de la leche |
| M1.8 Líquidos | 8.1–8.3 | 10 | Newtoniano o no newtoniano; anillo de Du Noüy |
| M1.9 Óptica e isomería | 9.1–9.3 | 10 | Mentol con [α] = −49,0°; R/S no es lo mismo que +/−; limoneno; Expediente E3 |

Las misiones M1.4–M1.9 son el **resumen que la UD1 hace de las UD2–6**. Sus preguntas usan los datos y la redacción de la UD1, y **no repiten** preguntas de los bancos 2–6.

### Banco 2 · Óscar · «Materiales para el satélite»
UD2 · 104 preguntas · al menos 21 de cálculo

**Caso:** hay que caracterizar polímeros para un satélite: densidad a varias temperaturas, calorimetría, conductividad y nanopartículas magnéticas.

| Misión | Apartados | Preg. | Prácticas clave |
|---|---|---|---|
| M2.1 Densidad de líquidos y sólidos | 1.1–1.4 | 15 | Picnómetro, aerómetro y balanza hidrostática con su precisión; Arquímedes; líquido auxiliar según el material |
| M2.2 Temperatura y densidad | 2.1–2.3 | 10 | Referencia a 20 °C; equilibrio térmico de 30 min; factores de corrección |
| M2.3 Densidad de gases | 3.1–3.3 | 13 | Boyle, Charles y Gay-Lussac; ρ = P·M/(R·T); tabla CNTP/STP (E8); factor Z; Expediente E10 |
| M2.4 Propiedades térmicas | 4.1–4.4 | 15 | Conducción, convección y radiación; método de mezclas; placa caliente protegida; normas ASTM e ISO |
| M2.5 Electricidad básica | 5.1–5.3 | 11 | Ley de Ohm; clasificación por conductividad; unidades SI |
| M2.6 Medir conductividad | 6.1–6.3 | 10 | Método de cuatro puntas; calibrar el conductímetro con KCl de 1413 µS/cm; 2 % por °C, compensación a 25 °C |
| M2.7 Magnetismo | 7.1–7.3 | 10 | Dia, para y ferromagnetismo; temperatura de Curie (Fe 770 °C, Ni 358 °C) |
| M2.8 Ensayos magnéticos | 8.1–8.3 | 10 | Balanza de Gouy; L/D > 10:1; muestra de 0,5–2,0 g; materiales de referencia |
| M2.9 Equipos y seguridad | 9.1–9.3 | 10 | Mantenimiento de cada equipo; EPI; interruptor diferencial de 30 mA |

### Banco 3 · Ramón · «Sublimar sin quemar»
UD3 · 60 preguntas · al menos 6 de cálculo

**Caso:** hay que purificar hasta un 98 % o más un sólido que se degrada por encima de 80 °C.

| Misión | Apartados | Preg. | Prácticas clave |
|---|---|---|---|
| M3.1 Equilibrios L-V, S-L y S-V | 1.1–1.3 | 15 | ln P frente a 1/T; efecto de las impurezas en el punto de fusión; ΔHsub > ΔHvap; Medir (meseta) |
| M3.2 Diagrama del agua | 2.1–2.3 | 16 | TrazarDiagrama P-T (punto triple a 273,16 K y 611,657 Pa; la línea de fusión tiene pendiente negativa); autoclave frente a cámara de vacío |
| M3.3 Sublimación | 3.1–3.3 | 16 | Colocar los 4 tipos con su ejemplo; evaluar la pureza (punto de fusión, GC, FTIR, DSC, RMN) |
| M3.4 Equipos de temperatura y presión | 4.1–4.3 | 13 | Baños, mufla y criostatos; qué vacío da cada bomba; calendario de mantenimiento |

### Banco 4 · Bea · «El soluto misterioso»
UD4 · 75 preguntas · al menos 15 de cálculo

**Caso:** llegan disoluciones problema. Hay que hallar el peso molecular de un soluto eligiendo la técnica adecuada.

| Misión | Apartados | Preg. | Prácticas clave |
|---|---|---|---|
| M4.1 Conceptos | 1.1–1.4 | 17 | Raoult; ΔT = K·m; π = C·R·T; tabla de rangos de cada técnica |
| M4.2 Peso molecular | 2.1–2.3 | 17 | Medir (meseta); M = K·g_s·1000/(ΔT·g_d); constantes de los disolventes |
| M4.3 Disoluciones concentradas | 3.1–3.3 | 13 | Coeficiente de actividad mayor o menor que 1; tabla Debye-Hückel, Davies y Pitzer |
| M4.4 Osmometría | 4.1–4.3 | 15 | Montaje; π = ρ·g·h; π/C frente a C; corte de la membrana 10 veces menor que el PM |
| M4.5 Equipos y seguridad | 5.1–5.3 | 13 | Beckmann y tubo de Cottrell; patrones de calibración; el benceno es cancerígeno |

### Banco 5 · Víctor · «El detergente retenido»
UD5 · 76 preguntas · al menos 16 de cálculo

**Caso:** un lote de detergente está retenido porque su viscosidad está fuera de rango. También hay que medir su tensión superficial.

| Misión | Apartados | Preg. | Prácticas clave |
|---|---|---|---|
| M5.1 Definiciones | 1.1–1.4 | 16 | Construir unidades; ν = μ/ρ; Young-Laplace; Jurin; CMC |
| M5.2 Leyes de la viscosidad | 2.1–2.4 | 16 | τ = μ·dv/dy; reogramas; Re < 2100; radio a la mitad, caudal a 1/16; Andrade, Vogel y Walther |
| M5.3 Viscosímetros | 3.1–3.4 | 16 | Medir (cronometro); Ostwald, Ubbelohde y Cannon-Fenske; Höppler; registro con 4 cifras (capilar) o 3 (rotacional) |
| M5.4 Tensión superficial | 4.1–4.4 | 15 | Wilhelmy, Du Noüy, gota pendiente y ascensión capilar; flameado; agua a 72,75 mN/m con tolerancia de ±0,5 |
| M5.5 Equipos y seguridad | 5.1–5.4 | 13 | Baño termostático; mantenimiento; flameado y vapores; guantes contra el calor frente a guantes químicos |

### Banco 6 · Nuria · «El jarabe turbio»
UD6 · 78 preguntas · al menos 16 de cálculo

**Caso:** un lote de solución de sacarosa tiene una ligera turbidez. Hay que pasarlo por el refractómetro, el polarímetro y el turbidímetro.

| Misión | Apartados | Preg. | Prácticas clave |
|---|---|---|---|
| M6.1 La luz | 1.1–1.4 | 16 | θi = θr; Snell; ángulo límite; n = c/v; número de Abbe; refracción molar |
| M6.2 Refractómetros | 2.1–2.4 | 16 | Medir (alinear); los 4 tipos; calibrar con agua a 1,3330; °Brix y su corrección por temperatura |
| M6.3 Polarimetría | 3.1–3.4 | 17 | Medir (igualar); Biot; mutarrotación; sacarímetro en °S; corrección de cero |
| M6.4 Opacidad y turbidez | 4.1–4.4 | 16 | T y A; 0° frente a 90°; NTU, FNU, FTU y EBC; límites del agua; formazina |
| M6.5 Equipos y seguridad | 5.1–5.4 | 13 | Etiqueta de fuera de servicio; clases de láser; EPI; niveles de riesgo del RD 39/1997 |

---

## 6. Preguntas

### Reparto por UD

| UD | 1 | 2 | 3 | 4 | 5 | 6 | **Total** |
|---|---|---|---|---|---|---|---|
| Preguntas | 100 | 104 | 60 | 75 | 76 | 78 | **493** |
| Mínimo de cálculo | 5 | 21 | 6 | 15 | 16 | 16 | 79 |

### Reglas
- **Formato:** el mismo JSON que `content/quimica`, con los campos `tipo`, `error_tipico`, `formula` y `calculo`.
- **Cobertura mínima:** 3 preguntas por subapartado y 1 por cada introducción de bloque. La comprueba `npm run validar`.
- **Estilo de examen tipo test.** Además de preguntas de comprensión, incluye **datos literales del temario**: cifras, normas, nombres de equipos y para qué sirve cada uno.
- **Distractores:** plausibles y con el mismo formato que la respuesta correcta. Nada de «todas las anteriores».
- **Explicación:** 3 líneas como máximo, y dice por qué cada distractor es tentador.
- **Expedientes:** 1 pregunta por cada expediente de la sección 7, dentro de su misión y contando en el total. Se marca con ⚠️.
- **Prohibido:** usar los números de los ejemplos del expediente E11 en preguntas de cálculo.

---

## 7. Expedientes Contradictorios

**Regla general:**
- **Si el temario se contradice a sí mismo**, se enseña la versión correcta que también aparece en el temario.
- **Si el temario se equivoca en todas partes**, para el examen se enseña la versión del temario y el expediente explica la real.

En los dos casos, la ficha lleva ⚠️.

| # | Tema | Qué dice el temario | Qué enseña el juego |
|---|---|---|---|
| E1 | Distancia a duchas y lavaojos | UD1 1.1 y UD2 9.3: 15 m como máximo. UD6 5.4: radio máximo de 10 m. UD5 5.4: menos de 10 segundos | Cada cifra en su unidad, con ⚠️. Daniel lo preguntará al profesor |
| E2 | Rangos de conductividad | UD1 5.3: conductor > 10⁶ S/m y aislante < 10⁻¹⁰. UD2 5.2: conductor > 10⁴, aislante < 10⁻⁸ y semiconductor en medio | La de la UD2, que es la más detallada |
| E3 | Fructosa | UD1 9.2: D-fructosa +13,5° y L-fructosa −66,5°. UD6 3.1: fructosa −92,4° (y sacarosa +66,5°) | La de la UD6. La D-fructosa natural es levógira (≈ −92°) |
| E4 | Factor de Van't Hoff | UD4 2.3: M_real = M_aparente / i | La del temario, para el examen. La real es M_real = i · M_aparente: si el soluto se disocia, el M aparente sale más bajo. Sin preguntas de cálculo con esta fórmula |
| E5 | Descenso de la presión de vapor | UD4 1.1: ΔP/P° ≈ M·m/1000, «con M el peso molecular del soluto» | La del temario, para el examen. En realidad M es el del **disolvente**. Sin preguntas de cálculo |
| E6 | Erratas de viscosidad en la UD5 | UD5 3.4: «η = v/ρ». UD5 2.1: «γ̇ = μ·dv/dy» | La correcta, que también está en la UD5 (1.1 y 2.2): ν = μ/ρ, η = ν·ρ y γ̇ = dv/dy |
| E7 | Ecuación de Vogel | UD5 1.2: log η = A + B/(T + C). UD5 2.4: ln μ = A + B/(T − C) | La de 2.4, que es la VFT real. En las preguntas, solo que tiene 3 parámetros y necesita 3 puntos |
| E8 | Condiciones normales | UD2 3.3: CNTP (IUPAC) a 0 °C y 1 atm; «STP moderno» a 25 °C y 1 bar | La tabla del temario. En realidad, la IUPAC usa 0 °C y 1 bar, y 25 °C con 1 bar es la SATP |
| E9 | Membranas del osmómetro | UD4 4.1: acetato de celulosa para más de 1000 Da. UD4 5.2: celofán para más de 10.000 Da, y acetato para «moléculas más pequeñas, típicamente por encima de 10.000» | Celofán para más de 10.000 Da; acetato para moléculas más pequeñas (más de 1000 Da) |
| E10 | Corregir la densidad de un gas | UD2 3.3: ρ_N = ρ·(T_N/T)·(P/P_N) | Esos son los factores del **volumen**. Para la densidad van al revés: ρ_N = ρ·(T/T_N)·(P_N/P). En los cálculos se usa siempre ρ = P·M/(R·T) |
| E11 | Ejemplos cuyos números no cuadran | Ver la lista de abajo | Ninguno se usa en preguntas de cálculo |

**Ejemplos del E11:**
- **Metano (UD2 3.1):** 2,5 g en 0,5 L son 5,0 g/L, no 1,02. Además, el metano a 2,5 atm y 25 °C tiene ≈ 1,64 g/L.
- **Alúmina (UD2 4.2):** con esos datos, el balance de calor da ≈ 2 J/(g·K), no 0,87.
- **Polímero de María (UD4 1.1):** 100 g de tolueno son ≈ 1,09 mol, no 0,109.
- **Ácido salicílico (UD3 3.1):** con un 8 % de impurezas, 5 kg solo contienen 4,6 kg de producto. Un rendimiento del 94 % (4,7 kg) es imposible.
- **Aceite de Carlos (UD5 1.2):** la ecuación de Andrade con esos dos puntos da ≈ 16,6 cSt a 60 °C, no 14,8.

---

## 8. Fórmulas de Oro (coleccionables)
- **UD2:** ρ = m/V · ρ_rel = ρ/ρ_agua · P·V = n·R·T · ρ_gas = P·M/(R·T) · V = I·R · Q = m·c·ΔT
- **UD3:** ln P frente a 1/T tiene pendiente −ΔHvap/R · ΔTf = Kf·m·i · ΔHsub > ΔHvap
- **UD4:**
  - P_A = X_A·P°_A
  - ΔP/P° = X_soluto
  - ΔTe = Ke·m
  - ΔTc = Kc·m
  - M = K·g_s·1000/(ΔT·g_d)
  - π = C·R·T
  - M = g·R·T/(π·V)
  - π = ρ·g·h
- **UD5:**
  - ν = μ/ρ
  - τ = μ·dv/dy
  - Re = ρ·v·D/μ
  - Q = π·r⁴·ΔP/(8·η·L)
  - ν = C·t
  - η = K·(ρs − ρl)·t
  - μ = A·e^(B/T)
  - τ = τ0 + μp·γ̇
  - ΔP = 2γ/R
  - h = 2γ·cosθ/(ρ·g·r)
  - γ = F/(P·cosθ)
  - γ = Fmax·f/(4πR)
- **UD6:**
  - n = c/v
  - n1·sinθ1 = n2·sinθ2
  - sinθc = n2/n1
  - tanθB = n2/n1
  - R = ((n − 1)/(n + 1))²
  - V_D = (nD − 1)/(nF − nC)
  - α = [α]·l·c (l en dm, c en g/mL)
  - T = I/I0
  - A = −log T
  - I ∝ 1/λ⁴
  - c = λ·ν
  - E = h·ν

---

## 9. Cifras de Oro (coleccionables)
- **UD1:**
  - Zona de análisis instrumental: 20–25 °C ±2 y 45–60 % de HR.
  - Almacén de reactivos: 15–25 °C y 30–50 % de HR.
  - Balanza analítica: 0,1 mg. Balanza de precisión: 1 mg.
  - Código CER: 6 cifras. Residuos de laboratorio: 16 05.
- **UD2:**
  - Picnómetro: ±0,0001 g/cm³.
  - Aerómetro: ±0,001 g/cm³ y más de 250 mL.
  - Balanza hidrostática: ±0,002 g/cm³.
  - Equilibrio térmico: 30 min.
  - Patrones de KCl: 1413 µS/cm y 12,88 mS/cm.
  - Conductividad: 2 % por °C, compensada a 25 °C.
  - Gouy: L/D > 10:1.
  - Temperatura de Curie: Fe 770 °C, Ni 358 °C.
  - Campana: 0,5 m/s. Interruptor diferencial: 30 mA.
- **UD3:**
  - Presión de vapor del agua a 25 °C: 3,17 kPa.
  - Punto triple del agua: 273,16 K y 611,657 Pa.
  - Punto triple del CO₂: 5,11 atm y −56,6 °C. Hielo seco: −78,5 °C.
  - El agua hierve a ≈ 81 °C a 50 kPa y a ≈ 76 °C a 40 kPa.
  - Punto de fusión: calentar a 1–2 °C/min.
  - Pureza > 99 %: rango de fusión < 1 °C.
  - Bombas de vacío: membrana 10 mbar; rotatoria 0,1 mbar; turbomolecular 10⁻⁸ mbar.
  - Autoclave: ensayo hidrostático a 1,3 veces la presión de trabajo.
- **UD4:**
  - Kb del agua: 0,512. Kf del agua: 1,86.
  - Benceno: Ke 2,53 y Kc 5,1. Ácido acético: Kc 3,9.
  - ΔT medido: al menos 10 veces la incertidumbre del termómetro.
  - Ebulliómetro: ±0,001 °C.
  - Debye-Hückel: A = 0,509.
  - Modelos de actividad: Davies 0,1–0,5 M; Pitzer hasta saturación.
- **UD5:**
  - 1 cP = 1 mPa·s. 1 cSt = 1 mm²/s.
  - Viscosidad del agua: 1,79 mPa·s a 0 °C y 0,28 a 100 °C.
  - Tensión superficial del agua a 20 °C: 72,8 mN/m. Baja ≈ 0,15 mN/m por °C.
  - Régimen laminar: Re < 2100.
  - Repetibilidad del capilar: 0,2–0,5 %.
  - Höppler: 10–15 mL de muestra.
  - Inmersión del anillo: 3–5 mm.
  - Filtro de muestra: 0,45 µm.
- **UD6:**
  - Línea D del sodio: 589,3 nm. Luz visible: 380–780 nm.
  - n_D²⁰ del agua: 1,3330. dn/dT ≈ −4×10⁻⁴ por °C.
  - Abbe: rango 1,300–1,700 y precisión ±0,0001.
  - Sacarosa: +66,5°. Fructosa: −92,4°.
  - Glucosa: α +112,2°, β +18,7°, equilibrio +52,7°.
  - Sacarímetro: 100 °S = 26 g en 100 mL, tubo de 200 mm.
  - Nefelometría: 90° y 860 nm.
  - Turbidez del agua: 1 NTU en el grifo, 0,3 NTU a la salida de la ETAP, 0,5 NTU en piscinas.
  - Muestra de turbidez: 4 °C y 24 h como máximo.

---

## 10. Modos (igual que en el Cartucho 02)
- **Turno de noche:** sistema Leitner con 5 cajas. Los intervalos se reducen a la mitad desde el 8 de enero.
- **Pre-auditorías:** una por banco, como en la sección 3.
- **Auditoría final:** 60 min y 40 preguntas por defecto. Las preguntas se reparten en proporción a las que tiene cada UD, con las opciones en orden aleatorio.
- **Auditoría infinita:** 100 preguntas y 5 matraces.
- **Laboratorio de práctica:** repetir cualquier mecánica sin que cuente.
- **Ficha del técnico:** la nota predicha solo aparece con al menos 150 preguntas distintas respondidas y al menos 15 de cada UD.
- **Examen sin calculadora:** opción en Options.
- **Coleccionables:** Expedientes, Fórmulas de Oro y Cifras de Oro.

---

## 11. Jefe final · Auditoría de ENAC
Reutiliza el jefe R-101 y cambia solo los textos.
- **Requisito:** los 6 sellos.
- **Barra de «Desviación»:** empieza en el 40 %. Cada acierto la baja 10 y cada fallo la sube 20. Si llega al 100 %, sale «Acreditación suspendida» y se repite la fase.
- **Fases:** 6 rondas, una por banco, de 6 preguntas cada una y sin pistas. Después, la **Inspección final**: 40 preguntas en 60 min.
- **Al ganar:** el lote L-1501 queda liberado, el laboratorio acreditado y salen los créditos.

---

## 12. Fases
Cada fase termina con tests, `npm run validar`, ZIP, un informe de 15 líneas como máximo y **STOP**. Si una fase es demasiado grande, divídela y avisa.

| Fase | Contenido |
|---|---|
| **F1** | Proyecto copiado, CLAUDE.md, mapa QC con los 6 bancos y Banco 1 completo (UD1, 100 preguntas) |
| **F2** | Banco 2 (UD2, 104) |
| **F3** | Mecánica Medir (sección 4.2) + Banco 3 (UD3, 60) + Banco 4 (UD4, 75) |
| **F4** | Banco 5 (UD5, 76) + Banco 6 (UD6, 78) |
| **F5** | Jefe ENAC, ajustes de la Auditoría final, cierre y créditos |

---

## 13. Plan de estudio (del 6 de diciembre al 15 de enero)
- **Mientras se construye el juego:** Turno de noche de Química cada día, y jugar cada banco nuevo en cuanto esté listo (al menos 1 misión al día).
- **Del 1 al 10 de enero:** todos los bancos terminados. Turno de noche diario y una pre-auditoría al día, cada día de un banco distinto.
- **Del 11 al 14 de enero:** una Auditoría final al día. Objetivo: un 8 o más en 3 auditorías seguidas.
- **14 de enero:** ensayo real. Química a las 16:00 y Pruebas Fisicoquímicas a las 17:00, seguidas.
