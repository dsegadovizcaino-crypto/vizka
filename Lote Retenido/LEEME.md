# VIZKA · Lote Retenido (Cartucho 03) — cómo jugar y probar

Juego para aprobar **Pruebas Fisicoquímicas (1251)** el 15/01/2027 a las 17:00. Un laboratorio
(Control de Calidad) con 6 bancos de ensayo. **Ya están los seis bancos (UD1 a UD6)**, la historia del L-1501, 2 minijuegos por misión el final (auditoría de ENAC) y música propia en cada sala.

## Arrancar el juego (cada vez)
1. Abre una terminal **en esta carpeta** (`Documents\Vizka\Lote Retenido`).
2. Solo la primera vez: `npm install`
3. `npm run dev` → se abre el navegador en **http://localhost:5175** (cada puerto tiene su propia partida).
4. Para pararlo: en la terminal, `Ctrl + C`.

## Controles
| Botón | Teclado | Móvil |
|---|---|---|
| Moverse / elegir | Flechas o WASD | Cruceta |
| **A** (aceptar, hablar) | Z, Intro o Espacio | Botón azul A |
| **B** (menú, volver) | X, Esc o Retroceso | Botón verde B |

## El laboratorio
Empiezas en la **recepción de Nexo QC**, junto a la entrada. Habla primero con el **Dr. Ferrer** (está a tu lado):
te explica el lote retenido L-1501 y la auditoría ENAC, y abre la puerta azul del **Banco 1** (arriba a la izquierda).
Arriba están las salas de los Bancos 1–3 y abajo las de los Bancos 4–6; cada puerta lleva su rótulo y su color.
Después de la misión M1.1 se abren los **Bancos 2** (Óscar), **3** (Ramón), **4** (Bea), **5** (Víctor) y **6** (Nuria).
**Tubi** te orienta en el mostrador y la **inspectora Montero** (a la derecha) hará la auditoría con los seis sellos.

**Dentro de cada sala:** cada misión tiene su **puesto** (una mesa con su equipo y una «?»). Los puestos se abren en
orden y te dejan **Empezar**, **Repetir** o **Repasar desde la práctica**. El **atril** junto a la salida es la
pre-auditoría: se abre al terminar todas las misiones de la sala. La sala se va iluminando según avanzas.

## La historia: el misterio del L-1501
El lote de jarabe L-1501 está retenido porque falló **seis ensayos**. ¿Está mal el lote o lo mide mal el laboratorio?
Cada sala esconde **una pista**: tras una misión concreta (M1.2, M2.2, M3.4, M4.2, M5.3 y M6.4) el guía te la cuenta,
y queda en la **carpeta roja del L-1501** de su sala. Las pistas se suman en la **pizarra del caso** de recepción
(arriba, junto a la puerta del Banco 3); con las seis aparece la **Conclusión**.

## El final: la auditoría de ENAC
- Con los **6 sellos** se abre la **puerta azul marino** de la derecha de recepción: la sala de auditoría.
- Habla con Montero. Hay **6 atriles** (uno por banco, se abren en orden): 6 preguntas de su UD y **sin pistas**.
  La barra **«Desviación»** empieza en el 40 %: cada acierto la baja 10 y cada fallo la sube 20. Si llega al 100 %,
  «Acreditación suspendida» y repites la fase.
- Tras las 6 fases, Montero hace la **Inspección final**: 40 preguntas en 60 minutos (como el examen). Con un 70 %,
  el **L-1501 queda liberado**, el laboratorio acreditado y puedes ver los **créditos**.

## Banco 1 · Orden en el laboratorio (UD1, 127 preguntas)
- Su sala es la **puerta azul** de arriba a la izquierda. 9 puestos (uno por misión) y el atril de la pre-auditoría.
- Cada misión: **prácticas** (colocar, calcular, construir) → **minijuegos** → **preguntas con 5 matraces**.
- **Minijuegos** (al menos 2 por misión): memoria, ordenar, elegir y tres nuevos: **Clasificar** (lleva cada
  tarjeta a su cubeta con ←→ y suéltala con A), **Monta la fórmula** (rellena los huecos con fichas; sobran
  señuelos) y **El intruso** (de 4 tarjetas, ¿cuál sobra?).
  Fallar en las prácticas no quita matraces. Con 3 rondas bien seguidas ganas la ficha del Manual.
- Misiones: M1.1 Instalaciones y equipos · M1.2 Mantenimiento · M1.3 PRL y residuos · M1.4 Estructura y estados ·
  M1.5 Propiedades físicas · M1.6 Diagramas de fase · M1.7 Coligativas · M1.8 Líquidos · M1.9 Óptica e isomería.
- Al hacerlas todas, la **pre-auditoría P1** (15 preguntas, aprobar con el 70 %) da el **sello 1**.
- Las preguntas con **⚠** son *Expedientes Contradictorios*: el temario dice una cosa rara y el juego te enseña
  la versión del temario (que es la del examen).

## Banco 2 · Materiales para el satélite (UD2, 135 preguntas)
- Su sala es la **puerta morada** de arriba, en el centro. Se abre al completar la M1.1 del Banco 1. 9 puestos y el atril.
- Misiones: M2.1 Densidad de líquidos y sólidos · M2.2 Temperatura y densidad · M2.3 Densidad de gases ·
  M2.4 Propiedades térmicas · M2.5 Electricidad básica · M2.6 Medir conductividad · M2.7 Magnetismo ·
  M2.8 Ensayos magnéticos · M2.9 Equipos y seguridad. La **pre-auditoría P2** (15 preguntas, 70 %) da el **sello 2**.
- Hay muchas prácticas de **calcular** (densidad, gases, calor, Ohm, conductividad): ten la calculadora a mano.
- Con **⚠** van los Expedientes Contradictorios de esta unidad: E1 (ducha, 15 m), E2 (conductores y aislantes),
  E8 (condiciones normales) y E10 (corregir la densidad de un gas).

## Banco 3 · Sublimar sin quemar (UD3, 61 preguntas)
- Su sala es la **puerta naranja** de arriba a la derecha. Se abre al completar la M1.1 del Banco 1.
- Misiones: M3.1 Equilibrios L-V, S-L y S-V · M3.2 Diagrama del agua ·
  M3.3 Sublimación · M3.4 Equipos de temperatura y presión. La **pre-auditoría P3** (15 preguntas, 70 %) da el **sello 3**.
- Estrena la práctica **Medir (meseta)**: una curva de temperatura en vivo. Pulsa **A** justo cuando la curva se
  queda plana (la meseta) y después elige qué temperatura marca. Si pulsas antes, en el subenfriamiento o tarde,
  Tubi te explica el fallo y la curva vuelve a empezar. Está en M3.1 (cristalización) y M3.2 (ebullición).
- M3.2 también tiene **Trazar** un diagrama P-T del agua: señalas el punto triple, las líneas y el punto crítico.
- Prácticas de calcular: ΔHvap con ln P frente a 1/T y con Clausius-Clapeyron, depresión del punto de fusión,
  presión absoluta en vacío, rendimiento, % de residuo y presión del ensayo hidrostático.

## Banco 4 · El soluto misterioso (UD4, 83 preguntas)
- Su sala es la **puerta verde** de abajo a la izquierda. Se abre al completar la M1.1 del Banco 1.
- Misiones: M4.1 Propiedades coligativas · M4.2 Peso molecular (ebulloscopia y crioscopia) ·
  M4.3 Actividad (γ, Debye-Hückel) · M4.4 Presión osmótica · M4.5 Equipos y seguridad. La **P4** da el **sello 4**.
- **Medir** las mesetas de ebullición y de congelación (¡ojo al subenfriamiento!) y **Trazar** el osmómetro.
- 22 preguntas de cálculo (ΔTe, ΔTc, peso molecular, π = cRT, log γ…). Expedientes ⚠: E4 (factor de Van't Hoff),
  E5 (descenso de la presión de vapor) y E9 (membranas del osmómetro y celofán).

## Banco 5 · El detergente retenido (UD5, 93 preguntas)
- Su sala es la **puerta amarilla** de abajo, en el centro. Se abre al completar la M1.1 del Banco 1.
- Misiones: M5.1 Definiciones · M5.2 Leyes de la viscosidad · M5.3 Viscosímetros ·
  M5.4 Tensión superficial · M5.5 Equipos y seguridad. La **P5** da el **sello 5**. Cada misión tiene 2 minijuegos.
- Estrena **Medir (cronómetro)**: el menisco del capilar (o la bola del Höppler) baja por el tubo. Pulsa **A** cuando
  pase por la marca 1 (arranca el cronómetro) y otra vez en la marca 2 (lo para). Luego eliges el resultado de
  ν = C·t o η = K·Δρ·t con tu tiempo. Si pulsas antes o tarde, Tubi te lo explica y se repite.
- 22 preguntas de cálculo (ν = µ/ρ, Laplace, Jurin, Newton, Bingham, Reynolds, Poiseuille, Andrade, Wilhelmy,
  Du Noüy…). Expedientes ⚠: E1 (duchas: la UD5 dice < 10 s), E6 (erratas η = v/ρ y «µ·dv/dy») y E7 (Vogel).

## Banco 6 · El jarabe turbio (UD6, 93 preguntas)
- Su sala es la **puerta roja** de abajo a la derecha (sala de óptica, en penumbra). Se abre al completar la M1.1.
- Misiones: M6.1 La luz · M6.2 Refractómetros · M6.3 Polarimetría · M6.4 Opacidad y turbidez ·
  M6.5 Equipos y seguridad. La **P6** da el **sello 6**. Cada misión tiene 2 minijuegos.
- Estrena **Medir (alinear)** en el refractómetro: **↑↓** quita la franja de color y **←→** lleva el borde a la cruz
  (mantén para ir rápido); **A** lee el índice. Y **Medir (igualar)** en el polarímetro: **←→** gira el analizador
  hasta que las dos mitades estén igual de **oscuras** (si están iguales pero claras, es el punto falso); **A** lee.
  Después de cada lectura hay una pregunta sobre ella.
- La calculadora tiene una fila nueva: **sen, asen, cos, tan, atan** (en grados), para Snell, el ángulo límite y Brewster.
- 21 preguntas de cálculo (reflectancia, Brewster, Snell, ángulo límite, n = c/v, número de Abbe, °Brix, Biot, °S,
  absorbancia, Rayleigh, dilución…). Expedientes ⚠: E1 (duchas: la UD6 dice radio de 10 m) y E3 (fructosa −92,4°).

## Menú B
Ficha del técnico · Manual del técnico (fichas ganadas) · **Coleccionables** · Minijuegos · Laboratorio de práctica ·
Turno de noche (repaso diario) · Opciones (incluye «Examen sin calculadora») · **Auditoría final** (con los 6 sellos:
40 preguntas en 60 min, el simulacro del examen).
- **Coleccionables**: Cifras de Oro, **Fórmulas de Oro** (41; se ganan con 3 aciertos seguidos de sus preguntas; A repasa
  la unidad) y **Expedientes ⚠** (E1–E12: lo que dice el temario y lo que enseña el juego; A marca «preguntado al profesor»).
La **nota predicha** dice «Faltan datos» hasta 150 preguntas respondidas y 15 de cada UD.

## Trucos para probar
- **Simular otro día**: añade `?dia=2026-12-07` a la dirección. **Controles táctiles en el PC**: añade `?tactil`.
- **Empezar de cero**: título → Nueva partida → «Sí, empezar de cero».

## Para quien programa
`npm test` · `npm run check` · `npm run validar` · `npm run build`. Reglas en `CLAUDE.md`; diseño en `docs/GDD.md`.
