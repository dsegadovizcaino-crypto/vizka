import { describe, expect, it } from 'vitest';
import { contenidoActivo } from '../src/contenido-activo.ts';
import { validar } from '../src/engine/validacion.ts';
import { GLIFOS } from '../src/art/fuente-datos.ts';

describe('contenido de la asignatura', () => {
  it('pasa el validador sin errores', () => {
    expect(validar(contenidoActivo).errores).toEqual([]);
  });
  it('todas las preguntas tienen una sola respuesta correcta y explicación', () => {
    for (const p of contenidoActivo.preguntas) {
      expect(p.opciones).toHaveLength(4);
      expect(p.correcta).toBeGreaterThanOrEqual(0);
      expect(p.correcta).toBeLessThan(4);
      expect(p.explicacion.length).toBeGreaterThan(10);
    }
  });
  it('la fuente tiene glifos de 10 filas × 5 columnas', () => {
    for (const [ch, g] of GLIFOS) {
      expect(g, ch).toHaveLength(10);
      for (const f of g) expect(f, ch).toHaveLength(5);
    }
  });
});

import { PLANTILLAS } from '../src/art/personajes.ts';
describe('arte de personajes', () => {
  it('cada fotograma mide 16×20', () => {
    for (const [dir, cuerpo] of Object.entries(PLANTILLAS.CUERPO)) {
      const piernas = PLANTILLAS.PIERNAS[dir === 'arriba' ? 'abajo' : (dir as 'abajo' | 'izquierda')];
      for (const p of piernas) {
        const filas = [...cuerpo, ...p];
        expect(filas, dir).toHaveLength(20);
        for (const f of filas) expect(f, `${dir}: ${f}`).toHaveLength(16);
      }
    }
    for (const p of PLANTILLAS.PATAS_TUBO) {
      const filas = [...PLANTILLAS.TUBO, ...p];
      expect(filas).toHaveLength(20);
      for (const f of filas) expect(f, f).toHaveLength(16);
    }
  });
});

import { cumpleFiltro, repartoPorPeso, seleccionar } from '../src/engine/contenido.ts';
describe('Torre de Auditoría (jefe final)', () => {
  const cfg = contenidoActivo.config;
  it('el examen reparte las preguntas según el peso de cada unidad y suma el total', () => {
    const r = repartoPorPeso(cfg.unidades, cfg.examen.numPreguntas);
    expect([...r.values()].reduce((s, v) => s + v, 0)).toBe(cfg.examen.numPreguntas);
    expect(r.get(1)).toBeGreaterThan(r.get(2)!); // la UD1 pesa más
    expect(repartoPorPeso([{ num: 1, peso: 1 }, { num: 2, peso: 1 }], 3).get(1)! + repartoPorPeso([{ num: 1, peso: 1 }, { num: 2, peso: 1 }], 3).get(2)!).toBe(3);
  });
  it('cada unidad tiene preguntas de sobra para el examen', () => {
    const r = repartoPorPeso(cfg.unidades, cfg.examen.numPreguntas);
    for (const u of cfg.unidades) expect(contenidoActivo.preguntas.filter((p) => p.unidad === u.num).length).toBeGreaterThanOrEqual(r.get(u.num)!);
  });
  it('las fases de la torre usan varias unidades', () => {
    const t1 = contenidoActivo.niveles.misiones.find((m) => m.id === 'T1')!;
    const sel = seleccionar({ ...t1.preguntas, max: undefined }, contenidoActivo.preguntas);
    expect(new Set(sel.map((p) => p.unidad))).toEqual(new Set([1, 3]));
    expect(cumpleFiltro({ unidades: [1, 2, 4] }, contenidoActivo.preguntas.find((p) => p.unidad === 5)!)).toBe(false);
    expect(contenidoActivo.niveles.misiones.find((m) => m.id === 'T3')!.examen).toBe(true);
  });
});
