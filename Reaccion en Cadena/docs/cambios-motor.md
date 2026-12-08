# Mejoras del motor hechas en el Cartucho 02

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
