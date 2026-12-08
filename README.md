<p align="center">
  <img src="Almacen%20en%20Crisis/src/art/brand/vizka-logo-8x-transparente.png" alt="VIZKA" width="292">
</p>

<p align="center"><b>Juegos retro de 16 bits para estudiar aprendiendo haciendo.</b></p>

<p align="center">
  <a href="https://dsegadovizcaino-crypto.github.io/vizka/"><b>▶ Jugar en el navegador</b></a>
</p>

---

VIZKA es una colección de RPG retro (pixel art, vista desde arriba) que he creado para estudiar las asignaturas de mi FP de laboratorio. En lugar de leer apuntes, el jugador **practica** (pesar, calcular, medir, ordenar), juega **minijuegos** y después responde **preguntas** tipo examen dentro de una historia con misiones, personajes y una inspección final.

Cada juego es un **cartucho** con su propia asignatura, mapa, historia y música.

| Cartucho | Juego | Asignatura | Preguntas | Jugar |
|---|---|---|---|---|
| 01 | **Almacén en Crisis** | Almacenamiento y Distribución en el Laboratorio | 558 | [▶](https://dsegadovizcaino-crypto.github.io/vizka/almacen-en-crisis/) |
| 02 | **Reacción en Cadena** | Química Aplicada | 643 | [▶](https://dsegadovizcaino-crypto.github.io/vizka/reaccion-en-cadena/) |
| 03 | **Lote Retenido** | Pruebas Fisicoquímicas | 592 | [▶](https://dsegadovizcaino-crypto.github.io/vizka/lote-retenido/) |

## Qué tienen los juegos

- **Aprender haciendo:** cada misión empieza con prácticas guiadas. Equivocarse ahí no penaliza: un personaje explica el fallo.
- **Mecánicas de laboratorio:** cálculos con calculadora integrada, mediciones en vivo (mesetas de temperatura, cronómetro en un viscosímetro, refractómetro y polarímetro), trazado de diagramas.
- **Repaso espaciado:** un "Turno de noche" diario repite lo que más cuesta, y una nota predicha estima cómo irías en el examen.
- **Simulacro de examen:** cada juego termina con una inspección final en modo examen, sin pistas y con tiempo.
- **Coleccionables:** Cifras de Oro, Fórmulas de Oro y fichas del Manual del técnico.
- **Funciona en el móvil y sin conexión:** es una PWA instalable con controles táctiles.
- **Todo original:** el arte, la fuente pixel, los efectos de sonido y la música chiptune se generan en código.

## Tecnología

TypeScript · [Phaser 4](https://phaser.io/) · Vite · Vitest · PWA (service worker propio). Cada juego tiene su documento de diseño (`docs/GDD.md`), tests automáticos (`tests/`) y un validador del contenido (`npm run validar`).

Los juegos se han construido con **IA (Claude Code)**: yo diseño cada juego, las mecánicas y las reglas del proyecto (`CLAUDE.md`), pruebo cada fase y decido los cambios; la IA programa siguiendo ese diseño.

## Jugar en local

```bash
cd "Lote Retenido"      # o cualquiera de los otros cartuchos
npm install
npm run dev
```

Más detalles de cada juego en su `LEEME.md`.

## Contenido

Las preguntas están redactadas con palabras propias a partir del temario de cada asignatura. Los PDF del temario no se incluyen en este repositorio. Proyecto personal de estudio, sin relación oficial con ningún centro educativo.

## Autor

**Daniel Segado Vizcaíno**: diseño, juegos y marca VIZKA.
