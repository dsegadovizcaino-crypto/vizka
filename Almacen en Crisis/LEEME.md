# VIZKA · Almacén en Crisis — cómo jugar y probar

## Arrancar el juego (cada vez)
1. Abre una terminal **en esta carpeta**.
2. Solo la primera vez: `npm install`
3. `npm run dev` → se abre el navegador en http://localhost:5173 (si no, ábrelo tú).
4. Para pararlo: en la terminal, `Ctrl + C`.

## Controles
| Botón | Teclado | Móvil |
|---|---|---|
| Moverse / elegir | Flechas o WASD | Cruceta |
| **A** (aceptar, hablar, leer) | Z, Intro o Espacio | Botón azul A |
| **B** (menú, pista, volver) | X, Esc o Retroceso | Botón verde B |

Al escribir el nombre, el teclado escribe letras: termina con **Intro**.

Se aprende haciendo: un personaje lo hace una vez, luego lo haces tú (↑↓ y A, o arrastrando con el ratón).
Equivocarse en la práctica no quita matraces: Tubi te explica. Con 3 aciertos seguidos ganas una ficha
del **Manual del técnico** (menú **B**). Las preguntas llegan solo después de practicar.

**Minijuegos (Zona 1):** después de practicar, cada misión trae uno o dos minijuegos (cartas de memoria,
ordenar los pasos de una emergencia o encargos como la tienda de armarios). Fallar no quita nada.
Si ya tenías la misión hecha, juégalos desde el menú **B → Minijuegos**.

**Cifras de Oro (menú B):** cada número clave del temario es una moneda. Se gana acertando su pregunta
3 veces seguidas. Pulsa **A** en esa pantalla para repasar las cifras de una unidad.

**Móvil en horizontal:** la cruceta va a la izquierda y A/B a la derecha, a los lados del juego.

## Trucos para probar
- **Simular otro día** (para ver el Turno de noche de mañana): añade `?dia=2026-12-07` a la dirección.
- **Ver los controles táctiles en el ordenador**: añade `?tactil` a la dirección.
- **Empezar de cero**: título → Nueva partida → "Sí, empezar de cero".

## Zona 1: el Almacén Principal (Fase 2)
- Se entra por la puerta de abajo a la izquierda del patio, después de la misión de la Dra. Ruiz.
- Dentro: Ruiz, Aurelio y Marta te dan las misiones M1.1–M1.7. Cada una: practicas primero y luego, la prueba.
- Los **«?»** que parpadean son fallos de seguridad: léelos todos (Marta te lo pide).
- Cuanto más avances, más luz hay. Al terminar las 7 misiones llega el **Inspector Valdés**:
  su pre-auditoría (15 preguntas, aprobado con 70 %) te da el **Sello de la Zona 1** y abre la Zona 2.

## Zona 2: la Sala de Clasificación (Fase 3)
- Se abre con el Sello de la Zona 1: puerta de ARRIBA a la izquierda del patio.
- Todas las misiones se practican primero (sin perder matraces) y después van las preguntas.
- La Dra. Ruiz te da M2.1 (sistemas de orden y colores), M2.2 (peligrosidad) y M2.3 (incompatibilidades).
- Antes de M2.3 tienes que encontrar las **6 parejas peligrosas** marcadas con «?» en las estanterías.
- Hugo, en la zona verde de bioseguridad, te da M2.4 (agentes biológicos y muestras).
- Después llega Valdés: pre-auditoría de 12 preguntas de la UD2 (70 %) → **Sello de Clasificación**.

## Zona 3: el Muelle de Carga (Fase 4)
- Se abre con el Sello de Clasificación: puerta de ARRIBA a la DERECHA del patio.
- Lucía (calidad) te pide inspeccionar los **5 bultos «?»** de la llegada y luego te da M3.1 (llegadas),
  M3.2 (papeles) y M3.4 (códigos y escáner).
- Rafa, el transportista con prisa, junto al camión de la derecha, te da M3.3 (preparar el envío).
- Después llega Valdés: pre-auditoría de 12 preguntas de la UD3 (70 %) → **Sello de Logística**.

## Zona 4: la Oficina de Stock (Fase 5)
- Se abre con el Sello de Logística: puerta de ABAJO a la DERECHA del patio.
- Lucía te pide revisar los **5 «?»** y te da M4.1 (colores de la UD4), M4.2 (clima) y M4.3 (señales y caducidades).
- Sergio, en el ordenador, te da M4.4 (inventario) y M4.5 (informática).
- En el archivo está la carpeta **Expedientes Contradictorios**: datos que cambian entre unidades. ¡Pregúntaselos al profe!
- Valdés: pre-auditoría de 12 preguntas de la UD4 (70 %) → **Sello de Gestión**.

## Zona 5: el Taller de Envasado (Fase 5)
- Se abre con el Sello de Gestión: puerta de ABAJO del todo en el patio.
- Carmen te pide revisar los **5 «?»** y te da M5.1 (materiales), M5.2 (envases y cierres) y M5.3 (limpieza y autoclave).
- Marta, en el vestuario, te da M5.4 (etiquetas y EPI).
- Valdés: pre-auditoría de 12 preguntas de la UD5 (70 %) → **Sello de Envasado**.

## La Torre de Auditoría (jefe final)
- Se abre con los 5 sellos: puerta de ARRIBA del todo en el patio.
- Fase 1: 10 preguntas de la UD3 y la UD1. Fase 2: encuentra los **10 fallos «?»** de la sala y responde
  10 preguntas de la UD1, la UD2 y la UD4. Tienes **90 segundos** para los 10 «?» (el reloj empieza con el
  primero y se para mientras lees). Si se acaba, no pierdes nada: los «?» vuelven y lo intentas otra vez. Fase 3: **Auditoría final**, como el examen real
  (40 preguntas, 60 minutos, sin pistas; las explicaciones, al final con «Repasar fallos»).
- Al ganar: certificado y la **Auditoría infinita** (simulacros siempre distintos). Meta: 80 % dos veces seguidas.

## Opciones (pantalla de título o botón B en el mapa)
- **Música** y **Efectos**: sí o no.
- **Exportar partida**: baja un archivo `.json` a Descargas. **Importar partida** lo carga en otro aparato
  (así pasas la partida del ordenador al móvil y al revés).
- **Exportar respuestas (CSV)**: todas tus respuestas con fecha, unidad, apartado y si acertaste. Se abre en Excel.

## Instalarlo en el móvil (sin conexión)
1. `npm run build` crea la carpeta `dist/`.
2. Sube esa carpeta a una web gratuita con HTTPS (por ejemplo, arrastrándola a Netlify Drop).
3. Abre el enlace en el Chrome del móvil → menú ⋮ → «Instalar aplicación» (o «Añadir a pantalla de inicio»).
4. Ábrelo una vez con internet. Desde entonces funciona sin conexión.
- Para probar la versión final en el ordenador: `npm run preview`.

## Comandos útiles
- `npm test` → tests (Leitner, estadísticas, guardado, contenido).
- `npm run validar` → revisa el banco de preguntas (`--completo` para ver la cobertura por apartado).
- `npm run build` → versión final en `dist/`.
- `npm run marca` → vuelve a generar los PNG del logo VIZKA y los iconos.
