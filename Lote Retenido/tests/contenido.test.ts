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
    expect(r.get(2)).toBeGreaterThan(r.get(3)!); // la UD2 pesa más que la UD3
  });
  it('el examen es el 15/01/2027 a las 17:00', () => {
    expect(cfg.examen).toMatchObject({ fecha: '2027-01-15', hora: '17:00', numPreguntas: 40, duracionMin: 60 });
  });
});

describe('contenido de fisicoquímica', () => {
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

describe('Banco 1 (UD1)', () => {
  const ud1 = contenidoActivo.preguntas.filter((p) => p.unidad === 1);
  const misiones = contenidoActivo.niveles.misiones;
  const cuantas: Record<string, number> = { 'M1.1': 15, 'M1.2': 14, 'M1.3': 14, 'M1.4': 14, 'M1.5': 14, 'M1.6': 14, 'M1.7': 14, 'M1.8': 14, 'M1.9': 14 };
  it('tiene las 127 preguntas de la UD1 y una parte de cálculo', () => {
    expect(ud1).toHaveLength(127);
    expect(ud1.filter((p) => p.tipo === 'calculo').length).toBeGreaterThanOrEqual(10);
    expect(new Set(ud1.map((p) => p.id)).size).toBe(127);
  });
  it('cada subapartado tiene al menos 4 preguntas y cada introducción de bloque al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 1)!;
    expect(u.apartados).toHaveLength(36);
    for (const a of u.apartados) {
      const n = ud1.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('las 9 misiones M1.x tienen su cupo de preguntas, práctica y un minijuego', () => {
    for (const [id, n] of Object.entries(cuantas)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), id).toHaveLength(n);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBeGreaterThan(0);
    }
    expect(Object.values(cuantas).reduce((s, v) => s + v, 0)).toBe(127);
  });
  it('la pre-auditoría 1 son 15 preguntas de la UD1, con 70 % y el sello 1', () => {
    expect(misiones.find((x) => x.id === 'P1')).toMatchObject({ preguntas: { unidad: 1, max: 15 }, aprobado: 0.7, premio: 'sello_1' });
  });
  it('el banco B1 lista sus misiones y los seis bancos existen', () => {
    const z = contenidoActivo.niveles.zonas;
    expect(z.find((x) => x.id === 'B1')!.misiones).toEqual(['M1.1', 'M1.2', 'M1.3', 'M1.4', 'M1.5', 'M1.6', 'M1.7', 'M1.8', 'M1.9', 'P1']);
    expect(z.map((x) => x.id)).toEqual(['B1', 'B2', 'B3', 'B4', 'B5', 'B6']);
  });
  it('los 3 expedientes contradictorios de la UD1 están marcados con ⚠', () => {
    const marcadas = ud1.filter((p) => /⚠/.test(p.tema + p.enunciado + p.explicacion));
    expect(marcadas.length).toBeGreaterThanOrEqual(3);
    expect(GLIFOS.has('⚠')).toBe(true);
  });
  it('cada pregunta de la misión está enseñada por uno de sus conceptos', () => {
    for (const m of misiones.filter((x) => x.id.startsWith('M1.'))) {
      const ids = new Set(contenidoActivo.practicas.filter((c) => m.practica?.includes(c.id)).flatMap((c) => c.preguntas));
      for (const p of seleccionar(m.preguntas, contenidoActivo.preguntas)) expect(ids.has(p.id), p.id).toBe(true);
    }
  });
});

describe('Banco 2 (UD2)', () => {
  const ud2 = contenidoActivo.preguntas.filter((p) => p.unidad === 2);
  const misiones = contenidoActivo.niveles.misiones;
  const cuantas: Record<string, number> = { 'M2.1': 18, 'M2.2': 14, 'M2.3': 15, 'M2.4': 18, 'M2.5': 14, 'M2.6': 14, 'M2.7': 14, 'M2.8': 14, 'M2.9': 14 };
  it('tiene las 135 preguntas de la UD2, al menos 28 de cálculo y ninguna repetida', () => {
    expect(ud2).toHaveLength(135);
    expect(ud2.filter((p) => p.tipo === 'calculo').length).toBeGreaterThanOrEqual(28);
    expect(new Set(ud2.map((p) => p.id)).size).toBe(135);
    for (const p of ud2) expect(p.id).toMatch(/^UD2-\d(\.\d)?-\d{3}$/);
  });
  it('cada subapartado tiene al menos 4 preguntas y cada introducción de bloque al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 2)!;
    expect(u.apartados).toHaveLength(38);
    for (const a of u.apartados) {
      const n = ud2.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('las 9 misiones M2.x tienen su cupo de preguntas, práctica y un minijuego', () => {
    for (const [id, n] of Object.entries(cuantas)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), id).toHaveLength(n);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBe(2);
    }
    expect(Object.values(cuantas).reduce((s, v) => s + v, 0)).toBe(135);
  });
  it('la pre-auditoría 2 son 15 preguntas de la UD2, con 70 % y el sello 2', () => {
    expect(misiones.find((x) => x.id === 'P2')).toMatchObject({ preguntas: { unidad: 2, max: 15 }, aprobado: 0.7, premio: 'sello_2' });
  });
  it('el banco B2 lista sus misiones', () => {
    const z = contenidoActivo.niveles.zonas;
    expect(z.find((x) => x.id === 'B2')!.misiones).toEqual(['M2.1', 'M2.2', 'M2.3', 'M2.4', 'M2.5', 'M2.6', 'M2.7', 'M2.8', 'M2.9', 'P2']);
  });
  it('los expedientes E1, E2, E8 y E10 están marcados con ⚠ y no usan los números del E11', () => {
    const marcadas = ud2.filter((p) => /⚠/.test(p.tema));
    expect(marcadas.map((p) => p.tema.match(/E\d+/)?.[0]).sort()).toEqual(['E1', 'E10', 'E2', 'E8']);
    for (const p of ud2.filter((q) => q.tipo === 'calculo')) {
      const t = JSON.stringify(p.calculo?.datos);
      expect(t, p.id).not.toMatch(/245\.3|247\.8|95\.2|21\.4|24\.1|0\.87|15\.3/);
    }
  });
  it('cada pregunta de la misión está enseñada por uno de sus conceptos', () => {
    for (const m of misiones.filter((x) => x.id.startsWith('M2.'))) {
      const ids = new Set(contenidoActivo.practicas.filter((c) => m.practica?.includes(c.id)).flatMap((c) => c.preguntas));
      for (const p of seleccionar(m.preguntas, contenidoActivo.preguntas)) expect(ids.has(p.id), p.id).toBe(true);
    }
  });
  it('los conceptos del Banco 2 llevan quien = oscar y las fichas caben en 4 líneas de 32 letras', () => {
    for (const c of contenidoActivo.practicas.filter((x) => x.id.startsWith('b2-'))) {
      expect(c.demo.quien, c.id).toBe('oscar');
      expect(c.ficha.lineas.length, c.id).toBeLessThanOrEqual(4);
      for (const l of c.ficha.lineas) expect(l.length, `${c.id}: ${l}`).toBeLessThanOrEqual(32);
    }
  });
});

describe('Banco 3 (UD3)', () => {
  const ud3 = contenidoActivo.preguntas.filter((p) => p.unidad === 3);
  const misiones = contenidoActivo.niveles.misiones;
  const cuantas: Record<string, number> = { 'M3.1': 15, 'M3.2': 16, 'M3.3': 16, 'M3.4': 14 };
  it('tiene las 61 preguntas de la UD3, al menos 6 de cálculo y ninguna repetida', () => {
    expect(ud3).toHaveLength(61);
    expect(ud3.filter((p) => p.tipo === 'calculo').length).toBeGreaterThanOrEqual(6);
    expect(new Set(ud3.map((p) => p.id)).size).toBe(61);
    for (const p of ud3) expect(p.id).toMatch(/^UD3-\d(\.\d)?-\d{3}$/);
  });
  it('cada subapartado tiene al menos 4 preguntas y cada introducción de bloque al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 3)!;
    expect(u.apartados).toHaveLength(16);
    for (const a of u.apartados) {
      const n = ud3.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('las 4 misiones M3.x tienen su cupo de preguntas, práctica y un minijuego', () => {
    for (const [id, n] of Object.entries(cuantas)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), id).toHaveLength(n);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBe(2);
    }
    expect(Object.values(cuantas).reduce((s, v) => s + v, 0)).toBe(61);
  });
  it('la pre-auditoría 3 son 15 preguntas de la UD3, con 70 % y el sello 3', () => {
    expect(misiones.find((x) => x.id === 'P3')).toMatchObject({ preguntas: { unidad: 3, max: 15 }, aprobado: 0.7, premio: 'sello_3' });
    expect(contenidoActivo.niveles.zonas.find((x) => x.id === 'B3')!.misiones).toEqual(['M3.1', 'M3.2', 'M3.3', 'M3.4', 'P3']);
  });
  it('cada pregunta de la misión está enseñada por uno de sus conceptos', () => {
    for (const m of misiones.filter((x) => x.id.startsWith('M3.'))) {
      const ids = new Set(contenidoActivo.practicas.filter((c) => m.practica?.includes(c.id)).flatMap((c) => c.preguntas));
      for (const p of seleccionar(m.preguntas, contenidoActivo.preguntas)) expect(ids.has(p.id), p.id).toBe(true);
    }
  });
  it('las preguntas de cálculo no usan los números del ácido salicílico (E11)', () => {
    for (const p of ud3.filter((q) => q.tipo === 'calculo')) {
      expect(p.enunciado, p.id).not.toMatch(/ácido salicílico|5 kg|94 ?%|4,7 kg/i);
      expect(JSON.stringify(p.calculo?.datos), p.id).not.toMatch(/4700|0\.94/);
    }
  });
  it('lleva las prácticas clave del GDD: Medir (meseta), Trazar P-T y los 4 tipos de sublimación', () => {
    const c = (id: string) => contenidoActivo.practicas.find((x) => x.id === id)!;
    expect(c('b3-medfus').mecanica).toMatchObject({ tipo: 'medir', modo: 'meseta' });
    expect(c('b3-medebu').mecanica).toMatchObject({ tipo: 'medir', modo: 'meseta' });
    expect(c('b3-trazarpt').mecanica).toMatchObject({ tipo: 'trazar' });
    expect(c('b3-cuatro').destinos.map((d) => d.texto)).toEqual(['Simple', 'Al vacío', 'Arrastre de gas', 'Fraccionada']);
  });
  it('los conceptos del Banco 3 llevan quien = ramon y las fichas caben en 4 líneas de 32 letras', () => {
    const cs = contenidoActivo.practicas.filter((x) => x.id.startsWith('b3-'));
    expect(cs).toHaveLength(30);
    for (const c of cs) {
      expect(c.demo.quien, c.id).toBe('ramon');
      expect(c.ficha.lineas.length, c.id).toBeLessThanOrEqual(4);
      for (const l of c.ficha.lineas) expect(l.length, `${c.id}: ${l}`).toBeLessThanOrEqual(32);
    }
  });
});

describe('Banco 6 (UD6)', () => {
  const ud6 = contenidoActivo.preguntas.filter((p) => p.unidad === 6);
  const misiones = contenidoActivo.niveles.misiones;
  const cuantas: Record<string, number> = { 'M6.1': 19, 'M6.2': 19, 'M6.3': 19, 'M6.4': 18, 'M6.5': 18 };
  const c = (id: string) => contenidoActivo.practicas.find((x) => x.id === id)!;
  it('tiene 93 preguntas de la UD6, al menos 19 de cálculo (20 %) y ninguna repetida', () => {
    expect(ud6).toHaveLength(93);
    expect(ud6.filter((p) => p.tipo === 'calculo').length).toBeGreaterThanOrEqual(19);
    expect(new Set(ud6.map((p) => p.id)).size).toBe(93);
    for (const p of ud6) expect(p.id).toMatch(/^UD6-\d(\.\d)?-\d{3}$/);
  });
  it('nivel nuevo: cada subapartado tiene al menos 4 preguntas y cada introducción al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 6)!;
    expect(u.apartados).toHaveLength(25);
    for (const a of u.apartados) {
      const n = ud6.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('las 5 misiones M6.x tienen su cupo de preguntas, práctica y dos minijuegos', () => {
    for (const [id, n] of Object.entries(cuantas)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), id).toHaveLength(n);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBe(2);
      for (const mj of m.minijuegos ?? []) expect((contenidoActivo.minijuegos ?? []).some((x) => x.id === mj), mj).toBe(true);
    }
    expect(Object.values(cuantas).reduce((s, v) => s + v, 0)).toBe(93);
  });
  it('la pre-auditoría 6 son 15 preguntas de la UD6, con 70 % y el sello 6', () => {
    expect(misiones.find((x) => x.id === 'P6')).toMatchObject({ preguntas: { unidad: 6, max: 15 }, aprobado: 0.7, premio: 'sello_6' });
    expect(contenidoActivo.niveles.zonas.find((x) => x.id === 'B6')!.misiones).toEqual(['M6.1', 'M6.2', 'M6.3', 'M6.4', 'M6.5', 'P6']);
  });
  it('cada pregunta de la misión está enseñada por uno de sus conceptos', () => {
    for (const m of misiones.filter((x) => x.id.startsWith('M6.'))) {
      const ids = new Set(contenidoActivo.practicas.filter((k) => m.practica?.includes(k.id)).flatMap((k) => k.preguntas));
      for (const p of seleccionar(m.preguntas, contenidoActivo.preguntas)) expect(ids.has(p.id), p.id).toBe(true);
    }
  });
  it('E1 y E3 están marcados con ⚠ en el tema, la explicación, el nombre y la ficha; se enseña la cifra de la UD6', () => {
    for (const e of ['E1', 'E3']) {
      const ps = ud6.filter((p) => p.tema.startsWith(`⚠ ${e} `));
      expect(ps.length, e).toBeGreaterThanOrEqual(1);
      for (const p of ps) expect(p.explicacion, p.id).toContain(`⚠ ${e}`);
    }
    for (const id of ['b6-e1', 'b6-e3']) {
      expect(c(id).nombre, id).toContain('⚠');
      expect(c(id).ficha.lineas.some((l) => l.includes('⚠')), id).toBe(true);
    }
    const fructosa = ud6.find((p) => p.tema === '⚠ E3 Fructosa en la UD6')!;
    expect(fructosa.opciones[fructosa.correcta]).toBe('−92,4°');
    const ducha = ud6.find((p) => p.tema === '⚠ E1 Duchas en la UD6')!;
    expect(ducha.opciones[ducha.correcta]).toContain('10 m');
  });
  it('las preguntas de cálculo no usan los números de los ejemplos del temario (E11)', () => {
    for (const p of ud6.filter((q) => q.tipo === 'calculo')) {
      expect(p.enunciado, p.id).not.toMatch(/1,4677|1,4705|1,4689|1,4691|1,4690|11,5 °Bx|10,8 °Bx|10,92|13,00 g|−24,1|−24,2|0,1305|13,05|13,3°|0,9998|0,4[123] NTU|1,3318|60°/);
    }
  });
  it('lleva Medir (alinear) en el Abbe y Medir (igualar) en el polarímetro', () => {
    expect(c('b6-medabbe').mecanica).toMatchObject({ tipo: 'medir', modo: 'alinear', magnitud: 'nD²⁰', decimales: 4 });
    expect(c('b6-medpol').mecanica).toMatchObject({ tipo: 'medir', modo: 'igualar', magnitud: 'α', unidad: '°' });
    expect(c('b6-medabbe').apartado).toBe('2.2');
    expect(c('b6-medpol').apartado).toBe('3.4');
  });
  it('los conceptos del Banco 6 llevan quien = nuria y las fichas caben en 4 líneas de 32 letras', () => {
    const cs = contenidoActivo.practicas.filter((x) => x.id.startsWith('b6-'));
    expect(cs).toHaveLength(55);
    for (const k of cs) {
      expect(k.demo.quien, k.id).toBe('nuria');
      expect(k.ficha.lineas.length, k.id).toBeLessThanOrEqual(4);
      for (const l of k.ficha.lineas) expect(l.length, `${k.id}: ${l}`).toBeLessThanOrEqual(32);
    }
  });
});

describe('Banco 5 (UD5)', () => {
  const ud5 = contenidoActivo.preguntas.filter((p) => p.unidad === 5);
  const misiones = contenidoActivo.niveles.misiones;
  const cuantas: Record<string, number> = { 'M5.1': 19, 'M5.2': 19, 'M5.3': 19, 'M5.4': 18, 'M5.5': 18 };
  it('tiene 93 preguntas de la UD5, al menos 19 de cálculo (20 %) y ninguna repetida', () => {
    expect(ud5).toHaveLength(93);
    expect(ud5.filter((p) => p.tipo === 'calculo').length).toBeGreaterThanOrEqual(19);
    expect(new Set(ud5.map((p) => p.id)).size).toBe(93);
    for (const p of ud5) expect(p.id).toMatch(/^UD5-\d(\.\d)?-\d{3}$/);
  });
  it('nivel nuevo: cada subapartado tiene al menos 4 preguntas y cada introducción al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 5)!;
    expect(u.apartados).toHaveLength(25);
    for (const a of u.apartados) {
      const n = ud5.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('las 5 misiones M5.x tienen su cupo de preguntas, práctica y dos minijuegos', () => {
    for (const [id, n] of Object.entries(cuantas)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), id).toHaveLength(n);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBe(2);
      for (const mj of m.minijuegos ?? []) expect((contenidoActivo.minijuegos ?? []).some((x) => x.id === mj), mj).toBe(true);
    }
    expect(Object.values(cuantas).reduce((s, v) => s + v, 0)).toBe(93);
  });
  it('la pre-auditoría 5 son 15 preguntas de la UD5, con 70 % y el sello 5', () => {
    expect(misiones.find((x) => x.id === 'P5')).toMatchObject({ preguntas: { unidad: 5, max: 15 }, aprobado: 0.7, premio: 'sello_5' });
    expect(contenidoActivo.niveles.zonas.find((x) => x.id === 'B5')!.misiones).toEqual(['M5.1', 'M5.2', 'M5.3', 'M5.4', 'M5.5', 'P5']);
  });
  it('cada pregunta de la misión está enseñada por uno de sus conceptos', () => {
    for (const m of misiones.filter((x) => x.id.startsWith('M5.'))) {
      const ids = new Set(contenidoActivo.practicas.filter((c) => m.practica?.includes(c.id)).flatMap((c) => c.preguntas));
      for (const p of seleccionar(m.preguntas, contenidoActivo.preguntas)) expect(ids.has(p.id), p.id).toBe(true);
    }
  });
  it('E1, E6 y E7 están marcados con ⚠ en el tema, la explicación, el nombre y la ficha', () => {
    for (const e of ['E1', 'E6', 'E7']) {
      const ps = ud5.filter((p) => p.tema.startsWith(`⚠ ${e} `));
      expect(ps.length, e).toBeGreaterThanOrEqual(1);
      for (const p of ps) expect(p.explicacion, p.id).toContain(`⚠ ${e}`);
    }
    for (const id of ['b5-e1', 'b5-e6', 'b5-e7']) {
      const c = contenidoActivo.practicas.find((x) => x.id === id)!;
      expect(c.nombre, id).toContain('⚠');
      expect(c.ficha.lineas.some((l) => l.includes('⚠')), id).toBe(true);
    }
    // E6: ninguna fórmula usa las erratas del temario
    for (const p of ud5.filter((q) => q.tipo === 'calculo')) expect(p.formula ?? '', p.id).not.toMatch(/η = ν \/ ρ|µ · µ/);
  });
  it('las preguntas de cálculo no usan los números de los ejemplos del temario (E11)', () => {
    for (const p of ud5.filter((q) => q.tipo === 'calculo')) {
      expect(p.enunciado, p.id).not.toMatch(/32,5|14,8|0,05 m\/s|4,5 Pa|90 mPa|68,2|32,4|0,09823|324,|325,1|31,2|31,3/);
    }
  });
  it('lleva el modo cronómetro de Medir: capilar (ν = C·t) y Höppler', () => {
    const c = (id: string) => contenidoActivo.practicas.find((x) => x.id === id)!;
    expect(c('b5-medcap').mecanica).toMatchObject({ tipo: 'medir', modo: 'cronometro', unidad: 'mm²/s' });
    expect(c('b5-medhop').mecanica).toMatchObject({ tipo: 'medir', modo: 'cronometro', unidad: 'mPa·s' });
  });
  it('los conceptos del Banco 5 llevan quien = victor y las fichas caben en 4 líneas de 32 letras', () => {
    const cs = contenidoActivo.practicas.filter((x) => x.id.startsWith('b5-'));
    expect(cs).toHaveLength(63);
    for (const c of cs) {
      expect(c.demo.quien, c.id).toBe('victor');
      expect(c.ficha.lineas.length, c.id).toBeLessThanOrEqual(4);
      for (const l of c.ficha.lineas) expect(l.length, `${c.id}: ${l}`).toBeLessThanOrEqual(32);
    }
  });
});

describe('Banco 4 (UD4)', () => {
  const ud4 = contenidoActivo.preguntas.filter((p) => p.unidad === 4);
  const misiones = contenidoActivo.niveles.misiones;
  const cuantas: Record<string, number> = { 'M4.1': 21, 'M4.2': 18, 'M4.3': 14, 'M4.4': 16, 'M4.5': 14 };
  it('tiene 83 preguntas de la UD4, al menos 17 de cálculo (20 %) y ninguna repetida', () => {
    expect(ud4).toHaveLength(83);
    expect(ud4.filter((p) => p.tipo === 'calculo').length).toBeGreaterThanOrEqual(17);
    expect(new Set(ud4.map((p) => p.id)).size).toBe(83);
    for (const p of ud4) expect(p.id).toMatch(/^UD4-\d(\.\d)?-\d{3}$/);
  });
  it('nivel nuevo: cada subapartado tiene al menos 4 preguntas y cada introducción al menos 2', () => {
    const u = contenidoActivo.config.unidades.find((x) => x.num === 4)!;
    expect(u.apartados).toHaveLength(21);
    for (const a of u.apartados) {
      const n = ud4.filter((p) => p.apartado === a.id).length;
      expect(n, a.id).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
    }
  });
  it('las 5 misiones M4.x tienen su cupo de preguntas, práctica y al menos un minijuego', () => {
    for (const [id, n] of Object.entries(cuantas)) {
      const m = misiones.find((x) => x.id === id)!;
      expect(seleccionar(m.preguntas, contenidoActivo.preguntas), id).toHaveLength(n);
      expect(m.practica?.length, id).toBeGreaterThan(0);
      expect(m.minijuegos?.length, id).toBeGreaterThanOrEqual(1);
      for (const mj of m.minijuegos ?? []) expect((contenidoActivo.minijuegos ?? []).some((x) => x.id === mj), mj).toBe(true);
    }
    expect(Object.values(cuantas).reduce((s, v) => s + v, 0)).toBe(83);
  });
  it('la pre-auditoría 4 son 15 preguntas de la UD4, con 70 % y el sello 4', () => {
    expect(misiones.find((x) => x.id === 'P4')).toMatchObject({ preguntas: { unidad: 4, max: 15 }, aprobado: 0.7, premio: 'sello_4' });
    expect(contenidoActivo.niveles.zonas.find((x) => x.id === 'B4')!.misiones).toEqual(['M4.1', 'M4.2', 'M4.3', 'M4.4', 'M4.5', 'P4']);
  });
  it('cada pregunta de la misión está enseñada por uno de sus conceptos', () => {
    for (const m of misiones.filter((x) => x.id.startsWith('M4.'))) {
      const ids = new Set(contenidoActivo.practicas.filter((c) => m.practica?.includes(c.id)).flatMap((c) => c.preguntas));
      for (const p of seleccionar(m.preguntas, contenidoActivo.preguntas)) expect(ids.has(p.id), p.id).toBe(true);
    }
  });
  it('E4, E5 y E9 están marcados con ⚠ y E4 y E5 no tienen preguntas de cálculo', () => {
    const marcadas = (e: string) => ud4.filter((p) => p.tema.startsWith(`⚠ ${e} `));
    for (const e of ['E4', 'E5', 'E9']) {
      expect(marcadas(e).length, e).toBeGreaterThanOrEqual(1);
      for (const p of marcadas(e)) expect(p.explicacion, p.id).toContain(`⚠ ${e}`);
    }
    for (const e of ['E4', 'E5']) for (const p of marcadas(e)) expect(p.tipo, p.id).not.toBe('calculo');
    for (const p of ud4.filter((q) => q.tipo === 'calculo')) {
      expect(`${p.formula} ${p.calculo?.expr}`, p.id).not.toMatch(/\/ *i\b|M·m\/1000|m \/ 1000/);
    }
    for (const id of ['b4-e4', 'b4-e5', 'b4-mem', 'b4-mem52']) {
      const c = contenidoActivo.practicas.find((x) => x.id === id)!;
      expect(c.nombre, id).toContain('⚠');
      expect(c.ficha.lineas.some((l) => l.includes('⚠')), id).toBe(true);
    }
  });
  it('las preguntas de cálculo no usan los números del polímero de María (E11)', () => {
    for (const p of ud4.filter((q) => q.tipo === 'calculo')) {
      expect(p.enunciado, p.id).not.toMatch(/tolueno|0,109|2850|28,4|0,8 mmHg/i);
      expect(JSON.stringify(p.calculo?.datos), p.id).not.toMatch(/0\.109|2850|28\.4/);
    }
  });
  it('lleva las prácticas clave del GDD: Medir (meseta), osmómetro (Trazar) y la tabla de modelos', () => {
    const c = (id: string) => contenidoActivo.practicas.find((x) => x.id === id)!;
    expect(c('b4-medcri').mecanica).toMatchObject({ tipo: 'medir', modo: 'meseta' });
    expect(c('b4-medeb').mecanica).toMatchObject({ tipo: 'medir', modo: 'meseta' });
    expect(c('b4-mont41').mecanica).toMatchObject({ tipo: 'trazar' });
    expect(c('b4-modelos').destinos.map((d) => d.texto)).toEqual(['D-H limitante', 'D-H extendida', 'Davies', 'Pitzer']);
    expect(c('b4-param14').destinos.map((d) => d.texto)).toEqual(['Presión de vapor', 'Ebullición', 'Congelación', 'Osmótica']);
  });
  it('los conceptos del Banco 4 llevan quien = bea y las fichas caben en 4 líneas de 32 letras', () => {
    const cs = contenidoActivo.practicas.filter((x) => x.id.startsWith('b4-'));
    expect(cs).toHaveLength(49);
    for (const c of cs) {
      expect(c.demo.quien, c.id).toBe('bea');
      expect(c.ficha.lineas.length, c.id).toBeLessThanOrEqual(4);
      for (const l of c.ficha.lineas) expect(l.length, `${c.id}: ${l}`).toBeLessThanOrEqual(32);
    }
  });
});

describe('Cobertura mínima (Fase D)', () => {
  it('la config exige 4 preguntas por subapartado y 2 por introducción', () => {
    expect(contenidoActivo.config.cobertura).toEqual({ apartado: 4, introduccion: 2 });
  });
  it('los seis bancos cumplen el mínimo en todos sus apartados', () => {
    for (const u of contenidoActivo.config.unidades) {
      for (const a of u.apartados) {
        const n = contenidoActivo.preguntas.filter((p) => p.unidad === u.num && p.apartado === a.id).length;
        expect(n, `UD${u.num} ${a.id}`).toBeGreaterThanOrEqual(a.id.includes('.') ? 4 : 2);
      }
    }
  });
});
