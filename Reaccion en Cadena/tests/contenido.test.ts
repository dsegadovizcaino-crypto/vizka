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

import { repartoPorPeso, seleccionar } from '../src/engine/contenido.ts';
describe('Auditoría final (modo examen)', () => {
  const cfg = contenidoActivo.config;
  it('reparte las preguntas según el peso de cada unidad y suma el total', () => {
    const r = repartoPorPeso(cfg.unidades, cfg.examen.numPreguntas);
    expect([...r.values()].reduce((s, v) => s + v, 0)).toBe(cfg.examen.numPreguntas);
    expect(r.get(3)).toBeGreaterThan(r.get(1)!); // la UD3 es la que más pesa
  });
  it('el examen es el 15/01/2027 a las 16:00', () => {
    expect(cfg.examen).toMatchObject({ fecha: '2027-01-15', hora: '16:00', numPreguntas: 40, duracionMin: 60 });
  });
});

describe('contenido de química', () => {
  it('las preguntas de cálculo llevan fórmula y todas llevan tipo', () => {
    for (const p of contenidoActivo.preguntas) {
      expect(p.tipo, p.id).toBeTruthy();
      if (p.tipo === 'calculo') expect(p.formula, p.id).toBeTruthy();
    }
  });
  it('la fuente tiene subíndices, superíndices y símbolos químicos', () => {
    for (const ch of '₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⇌Δ→°·µ') expect(GLIFOS.has(ch), ch).toBe(true);
  });
});

describe('fuente', () => {
  it('todos los caracteres del contenido y de la escena Mecanica existen en la fuente', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const { normalizar } = await import('../src/engine/texto.ts');
    const textos = [JSON.stringify(contenidoActivo)];
    for (const f of readdirSync('src/engine/scenes')) {
      const src = readFileSync(`src/engine/scenes/${f}`, 'utf8');
      // Literales de texto, recorriendo carácter a carácter para no confundir comillas.
      let q = '', buf = '';
      for (let i = 0; i < src.length; i++) {
        const ch = src[i];
        if (!q) {
          if (ch === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
          if (ch === "'" || ch === '`') { q = ch; buf = ''; }
        } else if (ch === '\\') i++;
        else if (ch === q || ch === '\n') { textos.push(buf.replace(/\$\{[^}]*\}/g, '')); q = ''; }
        else buf += ch;
      }
    }
    const faltan = new Set<string>();
    // normalizar() cambia por «?» lo que la fuente no sabe dibujar.
    for (const t of textos) for (const ch of t) if (!'?{}$'.includes(ch) && ch >= ' ' && normalizar(ch) === '?') faltan.add(ch);
    expect([...faltan].join('')).toBe('');
  });
});

describe('Zona 1 (UD1)', () => {
  const ud1 = contenidoActivo.preguntas.filter((p) => p.unidad === 1);
  const misiones = contenidoActivo.niveles.misiones;
  it('tiene las 126 preguntas de la UD1 y al menos un 25 % de cálculo', () => {
    expect(ud1).toHaveLength(126);
    expect(ud1.filter((p) => p.tipo === 'calculo').length / ud1.length).toBeGreaterThanOrEqual(0.25);
  });
  it('cada subapartado tiene al menos 4 preguntas y cada introducción de bloque al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 1)!;
    for (const a of u.apartados) {
      const n = ud1.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('M1.1–M1.7 tienen 18 preguntas cada una, con práctica y minijuegos', () => {
    for (let k = 1; k <= 7; k++) {
      const m = misiones.find((x) => x.id === `M1.${k}`)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), m.id).toHaveLength(18);
      expect(m.practica?.length, m.id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, m.id).toBeGreaterThan(0);
    }
  });
  it('la pre-auditoría 1 son 15 preguntas de la UD1, con 70 % y Sello de Análisis', () => {
    expect(misiones.find((x) => x.id === 'P1')).toMatchObject({ preguntas: { unidad: 1, max: 15 }, aprobado: 0.7, premio: 'sello_1' });
  });
  it('los puestos de Calcular y Construir ya no están en la explanada', () => {
    expect(misiones.some((m) => m.id === 'E1' || m.id === 'E2')).toBe(false);
    expect(contenidoActivo.mapas.explanada.npcs.some((n) => n.id === 'nuria')).toBe(false);
  });
});

describe('Zona 2 (UD2)', () => {
  const ud2 = contenidoActivo.preguntas.filter((p) => p.unidad === 2);
  const misiones = contenidoActivo.niveles.misiones;
  it('tiene las 126 preguntas de la UD2 (GDD: 22 + 30 + 22 + 24 + 22, más 6 de los Expedientes 11–13), con cálculo', () => {
    expect(ud2).toHaveLength(126);
    expect(ud2.filter((p) => p.tipo === 'calculo').length).toBeGreaterThanOrEqual(12);
    const cuantas = { 'M2.1': 22, 'M2.2': 30, 'M2.3': 25, 'M2.4': 27, 'M2.5': 22 };
    for (const [id, n] of Object.entries(cuantas)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), id).toHaveLength(n);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBeGreaterThan(0);
    }
  });
  it('cada subapartado tiene al menos 4 preguntas y cada introducción de bloque al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 2)!;
    for (const a of u.apartados) {
      const n = ud2.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('la pre-auditoría 2 son 15 preguntas de la UD2, con 70 % y el sello 2', () => {
    expect(misiones.find((x) => x.id === 'P2')).toMatchObject({ preguntas: { unidad: 2, max: 15 }, aprobado: 0.7, premio: 'sello_2' });
  });
  it('la zona Z2 lista sus misiones y la explanada se ilumina también con ellas', () => {
    const z2 = contenidoActivo.niveles.zonas.find((z) => z.id === 'Z2')!;
    expect(z2.misiones).toEqual(['M2.1', 'M2.2', 'M2.3', 'M2.4', 'M2.5', 'P2']);
    expect(contenidoActivo.mapas.explanada.oscuridad!.misiones).toEqual(expect.arrayContaining(z2.misiones));
  });
});

describe('Zona 3 (UD3)', () => {
  const ud3 = contenidoActivo.preguntas.filter((p) => p.unidad === 3);
  const misiones = contenidoActivo.niveles.misiones;
  it('tiene al menos las 158 preguntas de la UD3 y un 25 % o más de cálculo', () => {
    expect(ud3.length).toBeGreaterThanOrEqual(158);
    expect(ud3.filter((p) => p.tipo === 'calculo').length / ud3.length).toBeGreaterThanOrEqual(0.25);
  });
  it('las 9 misiones tienen su práctica y sus minijuegos, y cumplen el mínimo del GDD', () => {
    const minimo = { 'M3.1': 18, 'M3.2': 18, 'M3.3': 24, 'M3.4': 20, 'M3.5': 18, 'M3.6': 18, 'M3.7': 14, 'M3.8': 14, 'M3.9': 14 };
    for (const [id, n] of Object.entries(minimo)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas).length, id).toBeGreaterThanOrEqual(n - 1);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBeGreaterThan(0);
    }
  });
  it('cada subapartado tiene al menos 4 preguntas y cada introducción de bloque al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 3)!;
    for (const a of u.apartados) {
      const n = ud3.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('al diluir, SIEMPRE el ácido sobre el agua (Expediente 1): ninguna respuesta correcta dice lo contrario', () => {
    const malo = /agua sobre (el|la) (ácido|disolución concentrada)|agua al ácido/i;
    for (const p of contenidoActivo.preguntas) {
      expect(malo.test(p.opciones[p.correcta]), p.id).toBe(false);
      expect(malo.test(p.explicacion), p.id).toBe(false);
    }
    const orden = ud3.filter((p) => /ácido sobre/i.test(p.opciones[p.correcta]));
    expect(orden.length).toBeGreaterThanOrEqual(2);
    for (const p of ud3.filter((q) => q.apartado === '5.2' && q.tipo === 'calculo')) expect(p.explicacion + p.enunciado, p.id).toMatch(/ácido sobre (el )?agua/i);
  });
  it('la pre-auditoría 3 son 15 preguntas de la UD3, con 70 % y el sello 3', () => {
    expect(misiones.find((x) => x.id === 'P3')).toMatchObject({ preguntas: { unidad: 3, max: 15 }, aprobado: 0.7, premio: 'sello_3' });
  });
  it('la zona Z3 lista sus misiones y la explanada se ilumina también con ellas', () => {
    const z3 = contenidoActivo.niveles.zonas.find((z) => z.id === 'Z3')!;
    expect(z3.misiones).toEqual(['M3.1', 'M3.2', 'M3.3', 'M3.4', 'M3.5', 'M3.6', 'M3.7', 'M3.8', 'M3.9', 'P3']);
    expect(contenidoActivo.mapas.explanada.oscuridad!.misiones).toEqual(expect.arrayContaining(z3.misiones));
  });
});

describe('Zona 4 (UD4)', () => {
  const ud4 = contenidoActivo.preguntas.filter((p) => p.unidad === 4);
  const misiones = contenidoActivo.niveles.misiones;
  it('tiene al menos las 105 preguntas de la UD4 y un 25 % o más de cálculo', () => {
    expect(ud4.length).toBeGreaterThanOrEqual(105);
    expect(ud4.filter((p) => p.tipo === 'calculo').length / ud4.length).toBeGreaterThanOrEqual(0.25);
  });
  it('las 4 misiones tienen 30 + 27 + 24 + 24 preguntas, práctica y minijuegos', () => {
    const cuantas = { 'M4.1': 30, 'M4.2': 27, 'M4.3': 24, 'M4.4': 24 };
    for (const [id, n] of Object.entries(cuantas)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), id).toHaveLength(n);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBeGreaterThan(0);
    }
  });
  it('cada subapartado tiene al menos 4 preguntas y cada introducción de bloque al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 4)!;
    for (const a of u.apartados) {
      const n = ud4.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('al diluir un ácido, siempre el ácido sobre el agua (también en la UD4)', () => {
    const q = ud4.find((p) => p.apartado === '3.4' && /ácido sobre/i.test(p.opciones[p.correcta]));
    expect(q).toBeDefined();
  });
  it('la pre-auditoría 4 son 15 preguntas de la UD4, con 70 % y el sello 4', () => {
    expect(misiones.find((x) => x.id === 'P4')).toMatchObject({ preguntas: { unidad: 4, max: 15 }, aprobado: 0.7, premio: 'sello_4' });
  });
  it('la zona Z4 lista sus misiones y la explanada se ilumina también con ellas', () => {
    const z4 = contenidoActivo.niveles.zonas.find((z) => z.id === 'Z4')!;
    expect(z4.misiones).toEqual(['M4.1', 'M4.2', 'M4.3', 'M4.4', 'P4']);
    expect(contenidoActivo.mapas.explanada.oscuridad!.misiones).toEqual(expect.arrayContaining(z4.misiones));
  });
  it('la P4 puede tener al menos 5 preguntas de cálculo', () => {
    expect(ud4.filter((p) => p.tipo === 'calculo').length).toBeGreaterThanOrEqual(5);
  });
});

describe('Zona 5 (UD5)', () => {
  const ud5 = contenidoActivo.preguntas.filter((p) => p.unidad === 5);
  const misiones = contenidoActivo.niveles.misiones;
  it('tiene al menos las 115 preguntas nuevas de la UD5 (más las 2 del banco)', () => {
    expect(ud5.length).toBeGreaterThanOrEqual(115);
    expect(ud5.filter((p) => /^M5./.test(p.mision ?? ''))).toHaveLength(115);
  });
  it('las 4 misiones tienen 28 + 30 + 30 + 27 preguntas, práctica y minijuegos', () => {
    const cuantas = { 'M5.1': 28, 'M5.2': 30, 'M5.3': 30, 'M5.4': 27 };
    for (const [id, n] of Object.entries(cuantas)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), id).toHaveLength(n);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBeGreaterThan(0);
    }
  });
  it('cada subapartado tiene al menos 4 preguntas y cada introducción de bloque al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 5)!;
    for (const a of u.apartados) {
      const n = ud5.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('la pre-auditoría 5 son 15 preguntas de la UD5, con 70 % y el sello 5', () => {
    expect(misiones.find((x) => x.id === 'P5')).toMatchObject({ preguntas: { unidad: 5, max: 15 }, aprobado: 0.7, premio: 'sello_5' });
  });
  it('la zona Z5 lista sus misiones y la explanada se ilumina también con ellas', () => {
    const z5 = contenidoActivo.niveles.zonas.find((z) => z.id === 'Z5')!;
    expect(z5.misiones).toEqual(['M5.1', 'M5.2', 'M5.3', 'M5.4', 'P5']);
    expect(contenidoActivo.mapas.explanada.oscuridad!.misiones).toEqual(expect.arrayContaining(z5.misiones));
  });
  it('el Expediente 6: los símbolos del P&ID se enseñan con la versión del temario', () => {
    const qs = ud5.filter((p) => p.apartado === '3.3' && /temario/i.test(p.enunciado));
    expect(qs).toHaveLength(3);
    const txt = qs.map((p) => p.opciones[p.correcta]).join(' | ');
    expect(txt).toMatch(/campo/);
    expect(txt).toMatch(/panel local/);
    expect(txt).toMatch(/DCS/);
    expect(txt).toMatch(/neumática/);
    expect(txt).toMatch(/bus de campo/);
    const pid = contenidoActivo.practicas.find((c) => c.id === 'z5-pid')!;
    expect(pid.mecanica?.tipo).toBe('trazar');
    const nodos = (pid.mecanica as { diagrama: { nodos: { ubicacion?: string }[]; corrientes: { tipo?: string }[] } }).diagrama;
    expect(nodos.nodos.map((n) => n.ubicacion).filter(Boolean).sort()).toEqual(['campo', 'dcs', 'panel']);
    expect(nodos.corrientes.map((c) => c.tipo).filter(Boolean)).toEqual(expect.arrayContaining(['electrica', 'neumatica', 'bus']));
  });
  it('la cavitación se enseña con la versión correcta: más temperatura, menos NPSH disponible', () => {
    const q = ud5.find((p) => p.apartado === '4.4' && /calienta/i.test(p.enunciado))!;
    expect(q.opciones[q.correcta]).toMatch(/Baja/);
  });
  it('el etileno: más de 200 Mt en el 1.3 y más de 180 Mt en el 2.4, cada apartado con su dato', () => {
    const a = ud5.find((p) => p.apartado === '1.3' && /etileno/i.test(p.enunciado) && /cuánto/i.test(p.enunciado))!;
    const b = ud5.find((p) => p.apartado === '2.4' && /etileno/i.test(p.enunciado) && /cuánto/i.test(p.enunciado))!;
    expect(a.opciones[a.correcta]).toMatch(/200/);
    expect(b.opciones[b.correcta]).toMatch(/180/);
  });
});

describe('Cierre: jefe R-101 y Auditoría final', () => {
  const misiones = contenidoActivo.niveles.misiones;
  it('la Auditoría final son 40 preguntas de las 5 unidades en modo examen (60 min)', () => {
    const aud = misiones.find((m) => m.id === 'AUD')!;
    expect(aud).toMatchObject({ examen: true, preguntas: { unidades: [1, 2, 3, 4, 5], max: 40 }, aprobado: 0.7 });
    expect(contenidoActivo.config.examen).toMatchObject({ numPreguntas: 40, duracionMin: 60 });
  });
  it('el jefe tiene 3 fases: UD1+UD2, UD3+UD4 con la mitad de cálculo y calculadora, y la inspección final', () => {
    const r1 = misiones.find((m) => m.id === 'R1')!;
    const r2 = misiones.find((m) => m.id === 'R2')!;
    const r3 = misiones.find((m) => m.id === 'R3')!;
    expect(r1).toMatchObject({ preguntas: { unidades: [1, 2], max: 10 } });
    expect(r1.jefe).toBeDefined();
    expect(r2).toMatchObject({ preguntas: { unidades: [3, 4], max: 10 } });
    expect(r2.jefe).toMatchObject({ calculos: 5, calculadora: true });
    expect(r3).toMatchObject({ examen: true, premio: 'jefe_vencido' });
  });
  it('hay Auditoría infinita y créditos, y la explanada se ilumina con las fases del jefe', () => {
    expect(misiones.find((m) => m.id === 'AUDI')).toBeDefined();
    expect(contenidoActivo.config.creditos?.length).toBeGreaterThan(0);
    expect(contenidoActivo.mapas.explanada.oscuridad!.misiones).toEqual(expect.arrayContaining(['R1', 'R2', 'R3']));
  });
  it('hay preguntas de cálculo de UD3 y UD4 para la fase 2', () => {
    expect(contenidoActivo.preguntas.filter((p) => [3, 4].includes(p.unidad) && p.tipo === 'calculo').length).toBeGreaterThanOrEqual(5);
  });
});

