import { describe, expect, it } from 'vitest';
import { cargar, guardar, partidaNueva, type Almacen } from '../src/engine/systems/save.ts';
import { envolver, normalizar, paginar, rellenar } from '../src/engine/texto.ts';

function memoria(): Almacen & { datos: Map<string, string> } {
  const datos = new Map<string, string>();
  return { datos, getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => void datos.set(k, v), removeItem: (k) => void datos.delete(k) };
}

describe('guardado', () => {
  it('guarda y carga la partida', () => {
    const m = memoria();
    const p = partidaNueva('Dani', 0, false, { mapa: 'patio', x: 1, y: 2, dir: 'abajo' }, 3, '2026-12-05');
    p.monedas = 9;
    expect(guardar('test', p, m)).toBe(true);
    expect(cargar('test', m)?.monedas).toBe(9);
  });

  it('si el guardado está roto o el navegador falla, no rompe el juego', () => {
    const m = memoria();
    m.datos.set('vizka:test:partida', '{roto');
    expect(cargar('test', m)).toBeNull();
    const falla: Almacen = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('cuota'); }, removeItem: () => {} };
    expect(cargar('test', falla)).toBeNull();
    expect(guardar('test', partidaNueva('a', 0, false, { mapa: 'p', x: 0, y: 0, dir: 'abajo' }, 0, ''), falla)).toBe(false);
  });
});

describe('texto', () => {
  it('parte en líneas sin cortar palabras', () => {
    expect(envolver('uno dos tres cuatro', 8)).toEqual(['uno dos', 'tres', 'cuatro']);
    expect(envolver('a\nb', 10)).toEqual(['a', 'b']);
  });
  it('sustituye caracteres que la fuente no tiene', () => {
    expect(normalizar('“Hola” — ¿qué tal? ₂ 📖')).toBe('"Hola" - ¿qué tal? 2 ▤');
  });
  it('rellena nombre y género', () => {
    expect(rellenar('Bienvenid{o/a}, {nombre}', 'Ana', true)).toBe('Bienvenida, Ana');
    expect(rellenar('List{o/a}', 'Dani', false)).toBe('Listo');
  });

  it('reparte las líneas entre páginas sin dejar una palabra sola', () => {
    expect(paginar(['a', 'b', 'c', 'etiqueta.'], 3).map((p) => p.length)).toEqual([2, 2]);
    expect(paginar(['1', '2', '3', '4', '5', '6', '7'], 3).map((p) => p.length)).toEqual([3, 2, 2]);
    expect(paginar(['uno', 'dos.', 'tres', 'cuatro', 'cinco'], 3).map((p) => p.length)).toEqual([2, 3]);
    expect(paginar([], 3)).toEqual([['']]);
  });
});
