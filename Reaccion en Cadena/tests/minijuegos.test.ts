import { describe, expect, it } from 'vitest';
import { contenidoActivo } from '../src/contenido-activo.ts';
import { baraja, cifraConseguida, cifrasNuevas, flagCifra, flagMinijuego, minijuegosPendientes, opcionesCaso } from '../src/engine/minijuegos.ts';
import { validar } from '../src/engine/validacion.ts';
import type { Cifra, Contenido, MinijuegoElegir, Mision } from '../src/engine/tipos.ts';
import type { Evento } from '../src/engine/systems/stats.ts';

const ev = (id: string, acierto: boolean): Evento => ({ fecha: '2026-12-05T10:00:00Z', idPregunta: id, acierto, tiempoMs: 1000, modo: 'historia' });
const cifra: Cifra = { id: 'oro-x', unidad: 1, cifra: '50 L', texto: 'Inflamables', preguntas: ['P1', 'P2'] };

describe('minijuegos', () => {
  it('la baraja tiene dos cartas por pareja', () => {
    const b = baraja([{ a: 'A', b: '1' }, { a: 'B', b: '2' }]);
    expect(b).toHaveLength(4);
    expect(b.filter((c) => c.par === 0).map((c) => c.lado).sort()).toEqual(['a', 'b']);
  });

  it('cada caso muestra la correcta y como mucho 4 opciones', () => {
    const mj: MinijuegoElegir = {
      id: 'x', tipo: 'elegir', titulo: '', quien: 'tubi', intro: '', fin: '',
      opciones: ['a', 'b', 'c', 'd', 'e', 'f'],
      casos: [{ texto: 't', icono: 'bote', correcta: 'c', porque: '' }, { texto: 't', icono: 'bote', correcta: 'x', opciones: ['x', 'y'], porque: '' }],
    };
    for (let k = 0; k < 20; k++) {
      const o = opcionesCaso(mj, 0);
      expect(o).toHaveLength(4);
      expect(o).toContain('c');
      expect(new Set(o).size).toBe(4);
    }
    expect(opcionesCaso(mj, 1).sort()).toEqual(['x', 'y']);
  });

  it('los minijuegos superados no se repiten (salvo al repasar)', () => {
    const mj = (id: string): MinijuegoElegir => ({ id, tipo: 'elegir', titulo: '', quien: 'tubi', intro: '', fin: '', casos: [] });
    const c = { ...(contenidoActivo as Contenido), minijuegos: [mj('a'), mj('b')] };
    const m = { id: 'X', nombre: '', preguntas: {}, minijuegos: ['a', 'b'] } as Mision;
    expect(minijuegosPendientes(c, m, {})).toEqual(m.minijuegos);
    const flags = { [flagMinijuego(m.minijuegos![0])]: true };
    expect(minijuegosPendientes(c, m, flags)).toEqual(m.minijuegos!.slice(1));
    expect(minijuegosPendientes(c, m, flags, true)).toEqual(m.minijuegos);
  });
});

describe('Cifras de Oro', () => {
  it('se gana con 3 aciertos seguidos de sus preguntas', () => {
    expect(cifraConseguida(cifra, [ev('P1', true), ev('P2', true)])).toBe(false);
    expect(cifraConseguida(cifra, [ev('P1', true), ev('OTRA', false), ev('P2', true), ev('P1', true)])).toBe(true);
    expect(cifraConseguida(cifra, [ev('P1', true), ev('P2', false), ev('P1', true), ev('P1', true)])).toBe(false);
  });

  it('solo avisa una vez de cada cifra', () => {
    const c = { cifras: [cifra] } as unknown as Contenido;
    const eventos = [ev('P1', true), ev('P1', true), ev('P2', true)];
    expect(cifrasNuevas(c, 'P2', eventos, {}).map((x) => x.id)).toEqual(['oro-x']);
    expect(cifrasNuevas(c, 'P2', eventos, { [flagCifra('oro-x')]: true })).toEqual([]);
    expect(cifrasNuevas(c, 'OTRA', eventos, {})).toEqual([]);
  });
});

describe('contenido de minijuegos y cifras', () => {
  it('pasa el validador', () => {
    const inf = validar(contenidoActivo as Contenido);
    expect(inf.errores.filter((e) => e.startsWith('Minijuego') || e.startsWith('Cifra') || e.includes('minijuego'))).toEqual([]);
  });

  it('el validador detecta un minijuego roto', () => {
    const c = { ...(contenidoActivo as Contenido) };
    c.minijuegos = [{ id: 'roto', tipo: 'ordenar', titulo: '', quien: 'nadie', intro: '', fin: '', pasos: [{ texto: 'x', porque: '' }] }];
    const errores = validar(c).errores.join('\n');
    expect(errores).toContain('personaje que no existe');
    expect(errores).toContain('de 2 a 6 pasos');
  });
});
